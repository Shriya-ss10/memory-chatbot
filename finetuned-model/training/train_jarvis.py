import os
import torch

from datasets import load_dataset
from transformers import AutoTokenizer, AutoModelForCausalLM
from peft import LoraConfig
from trl import SFTConfig, SFTTrainer


# ============================================================
# 1. PROJECT PATHS
# ============================================================

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TRAIN_DATASET_PATH = os.path.join(
    BASE_DIR,
    "dataset",
    "jarvis",
    "train_chat.jsonl"
)

VALIDATION_DATASET_PATH = os.path.join(
    BASE_DIR,
    "dataset",
    "jarvis",
    "validation_chat.jsonl"
)

OUTPUT_DIR = os.path.join(
    BASE_DIR,
    "models",
    "jarvis-lora"
)

MODEL_NAME = "Qwen/Qwen2.5-0.5B-Instruct"


# ============================================================
# 2. CHECK GPU
# ============================================================

print("=" * 60)
print("HARDWARE CHECK")
print("=" * 60)

print("PyTorch:", torch.__version__)
print("ROCm:", torch.version.hip)
print("GPU available:", torch.cuda.is_available())

if not torch.cuda.is_available():
    raise RuntimeError(
        "AMD GPU was not detected by PyTorch. "
        "Training will not start."
    )

print("GPU:", torch.cuda.get_device_name(0))
print()


# ============================================================
# 3. LOAD DATASETS
# ============================================================

print("=" * 60)
print("LOADING DATASETS")
print("=" * 60)

train_dataset = load_dataset(
    "json",
    data_files=TRAIN_DATASET_PATH,
    split="train"
)

validation_dataset = load_dataset(
    "json",
    data_files=VALIDATION_DATASET_PATH,
    split="train"
)

print("Training examples:", len(train_dataset))
print("Validation examples:", len(validation_dataset))

print("Columns:", train_dataset.column_names)
print()

if "messages" not in train_dataset.column_names:
    raise ValueError(
        "Training dataset must contain a 'messages' column."
    )

if "messages" not in validation_dataset.column_names:
    raise ValueError(
        "Validation dataset must contain a 'messages' column."
    )


# ============================================================
# 4. LOAD TOKENIZER
# ============================================================

print("=" * 60)
print("LOADING TOKENIZER")
print("=" * 60)

tokenizer = AutoTokenizer.from_pretrained(
    MODEL_NAME
)

print("Tokenizer loaded.")
print()


# ============================================================
# 5. LOAD BASE MODEL
# ============================================================

print("=" * 60)
print("LOADING BASE MODEL")
print("=" * 60)

model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    torch_dtype=torch.float32
)

print("Base model loaded.")
print()


# ============================================================
# 6. LoRA CONFIGURATION
# ============================================================

lora_config = LoraConfig(
    # More adapter capacity for persona/style learning.
    r=16,

    lora_alpha=32,

    lora_dropout=0.05,

    # Keep this conservative for memory usage.
    target_modules=["q_proj", "v_proj"],

    bias="none",

    task_type="CAUSAL_LM"
)


# ============================================================
# 7. TRAINING CONFIGURATION
# ============================================================

training_args = SFTConfig(
    output_dir=OUTPUT_DIR,

    # Small batch because this is an integrated GPU.
    per_device_train_batch_size=1,

    # Effective batch size = 1 * 4 = 4.
    gradient_accumulation_steps=4,

    num_train_epochs=3,

    learning_rate=2e-4,

    # Dataset examples are short, so 512 is sufficient.
    max_length=512,

    # Evaluate after every epoch.
    eval_strategy="epoch",

    # Save after every epoch.
    save_strategy="epoch",

    # Print training information.
    logging_steps=5,

    # Use the AMD GPU through ROCm.
    use_cpu=False,

    # Qwen chat EOS token.
    eos_token="<|im_end|>",

    # Calculate loss primarily from assistant responses.
    assistant_only_loss=True,

    # No external experiment tracking.
    report_to="none",

    # Keep dataloader simple for Windows.
    dataloader_num_workers=0,

    # Let TRL process the messages column.
    remove_unused_columns=False,
)


# ============================================================
# 8. CREATE TRAINER
# ============================================================

print("=" * 60)
print("CREATING TRAINER")
print("=" * 60)

trainer = SFTTrainer(
    model=model,
    args=training_args,

    train_dataset=train_dataset,
    eval_dataset=validation_dataset,

    processing_class=tokenizer,

    peft_config=lora_config,
)

print("Trainer ready.")
print()


# ============================================================
# 9. SHOW TRAINABLE PARAMETERS
# ============================================================

print("=" * 60)
print("TRAINABLE PARAMETERS")
print("=" * 60)

trainer.model.print_trainable_parameters()
print()


# ============================================================
# 10. START TRAINING
# ============================================================

print("=" * 60)
print("STARTING JARVIS FINE-TUNING")
print("=" * 60)

print("Base model:", MODEL_NAME)
print("Training examples:", len(train_dataset))
print("Validation examples:", len(validation_dataset))
print("Epochs: 3")
print("LoRA rank: 16")
print("LoRA alpha: 32")
print()

# trainer.train()


# ============================================================
# 11. SAVE LoRA ADAPTER
# ============================================================

#print()
#print("=" * 60)
# print("SAVING JARVIS LoRA ADAPTER")
#print("=" * 60)

#trainer.save_model(OUTPUT_DIR)
#tokenizer.save_pretrained(OUTPUT_DIR)

#print("Saved to:")
#print(OUTPUT_DIR)
#print()

#print("=" * 60)
#print("JARVIS TRAINING COMPLETE")
#print("=" * 60)