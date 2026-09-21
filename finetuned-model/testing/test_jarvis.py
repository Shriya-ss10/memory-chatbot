import os
import torch

from transformers import AutoTokenizer, AutoModelForCausalLM
from peft import PeftModel

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MODEL_NAME = "Qwen/Qwen2.5-0.5B-Instruct"

ADAPTER_PATH = os.path.join(
    BASE_DIR,
    "models",
    "jarvis-lora"
)

print("=" * 70)
print("JARVIS MODEL EVALUATION")
print("=" * 70)

print("PyTorch:", torch.__version__)
print("ROCm:", torch.version.hip)
print("GPU available:", torch.cuda.is_available())

if not torch.cuda.is_available():
    raise RuntimeError("AMD GPU was not detected.")

print("GPU:", torch.cuda.get_device_name(0))
print()

print("=" * 70)
print("LOADING TOKENIZER")
print("=" * 70)

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

print("Tokenizer loaded.")
print()

print("=" * 70)
print("LOADING BASE MODEL")
print("=" * 70)

base_model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    torch_dtype=torch.float32
)

base_model.to("cuda")

print("Base model loaded.")
print()

print("=" * 70)
print("LOADING JARVIS LoRA")
print("=" * 70)

jarvis_model = PeftModel.from_pretrained(
    base_model,
    ADAPTER_PATH
)

jarvis_model.to("cuda")

print("JARVIS adapter loaded.")
print()

TEST_PROMPTS = [
    "Hello.",
    "What can you do?",
    "I'm hungry.",
    "Why am I getting a NullPointerException?",
    "My code isn't working.",
    "What's the weather like?",
    "I need to buy a new laptop.",
    "Stop calling me sir and talk normally.",
    "I think Python is better than Java.",
    "I'm going to destroy this laptop.",
]


def generate_response(model, prompt):
    messages = [
        {
            "role": "user",
            "content": prompt
        }
    ]

    text = tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=True
    )

    inputs = tokenizer(
        text,
        return_tensors="pt"
    ).to("cuda")

    with torch.no_grad():
        output = model.generate(
            **inputs,
            max_new_tokens=100,
            do_sample=False,
            pad_token_id=tokenizer.eos_token_id
        )

    generated_tokens = output[0][inputs["input_ids"].shape[1]:]

    response = tokenizer.decode(
        generated_tokens,
        skip_special_tokens=True
    )

    return response.strip()


print("=" * 70)
print("BASE QWEN vs JARVIS")
print("=" * 70)

for i, prompt in enumerate(TEST_PROMPTS, start=1):
    print("\n" + "-" * 70)
    print(f"TEST {i}")
    print("-" * 70)

    print("USER:")
    print(prompt)

    print("\nBASE QWEN:")

    # Temporarily disable the LoRA adapter
    # so this is a genuine base-model response.
    with jarvis_model.disable_adapter():
        base_response = generate_response(
            jarvis_model,
            prompt
        )

    print(base_response)

    print("\nJARVIS:")

    jarvis_response = generate_response(
        jarvis_model,
        prompt
    )

    print(jarvis_response)


print("\n" + "=" * 70)
print("EVALUATION COMPLETE")
print("=" * 70)