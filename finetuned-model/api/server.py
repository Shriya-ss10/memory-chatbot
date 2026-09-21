import os
import torch

from fastapi import FastAPI
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForCausalLM
from peft import PeftModel

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MODEL_NAME = "Qwen/Qwen2.5-0.5B-Instruct"

ADAPTER_PATH = os.path.join(
    BASE_DIR,
    "models",
    "jarvis-lora"
)

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

print("=" * 70)
print("LOCAL JARVIS MODEL API")
print("=" * 70)

print("PyTorch:", torch.__version__)
print("ROCm:", torch.version.hip)
print("Device:", DEVICE)

if DEVICE == "cuda":
    print("GPU:", torch.cuda.get_device_name(0))

print()

print("Loading tokenizer...")
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

print("Loading base model...")
base_model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    torch_dtype=torch.float32
)

base_model.to(DEVICE)

print("Loading JARVIS LoRA adapter...")
jarvis_model = PeftModel.from_pretrained(
    base_model,
    ADAPTER_PATH
)

jarvis_model.to(DEVICE)

print("Model loaded successfully.")
print()


app = FastAPI(
    title="Local Qwen Model API"
)


class ChatRequest(BaseModel):
    message: str
    model: str = "jarvis"
    previousMessages: list[dict] = []


def generate_response(model, messages):
    text = tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=True
    )

    inputs = tokenizer(
        text,
        return_tensors="pt"
    ).to(DEVICE)

    with torch.no_grad():
        output = model.generate(
            **inputs,
            max_new_tokens=200,
            do_sample=True,
            temperature=0.7,
            top_p=0.9,
            pad_token_id=tokenizer.eos_token_id
        )

    generated_tokens = output[0][
        inputs["input_ids"].shape[1]:
    ]

    response = tokenizer.decode(
        generated_tokens,
        skip_special_tokens=True
    )

    return response.strip()


@app.get("/")
def root():
    return {
        "message": "Local Qwen/JARVIS API is running"
    }


@app.post("/chat")
def chat(request: ChatRequest):

    if request.model not in ["qwen", "jarvis"]:
        return {
            "error": "Invalid model. Use 'qwen' or 'jarvis'."
        }

    messages = []

    for message in request.previousMessages:
        role = message.get("role")
        content = message.get("content")

        if role in ["user", "assistant"] and content:
            messages.append({
                "role": role,
                "content": content
            })

    messages.append({
        "role": "user",
        "content": request.message
    })

    if request.model == "qwen":

        with jarvis_model.disable_adapter():
            response = generate_response(
                jarvis_model,
                messages
            )

    else:

        response = generate_response(
            jarvis_model,
            messages
        )

    return {
        "response": response,
        "model": request.model
    }