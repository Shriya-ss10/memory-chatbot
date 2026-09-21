from datasets import load_dataset

DATASET_NAME = "roger33303/jarvis-dataset"
OUTPUT_DIR = "dataset/jarvis"

print("Loading JARVIS dataset...")
dataset = load_dataset(DATASET_NAME)

train = dataset["train"]

print("\n" + "=" * 60)
print("CREATING TRAIN / VALIDATION SPLIT")
print("=" * 60)

print(f"Original examples: {len(train)}")

# 90% training, 10% validation
split = train.train_test_split(
    test_size=0.10,
    seed=42
)

train_dataset = split["train"]
validation_dataset = split["test"]

print(f"Training examples: {len(train_dataset)}")
print(f"Validation examples: {len(validation_dataset)}")

# Save locally
train_dataset.to_json(
    f"{OUTPUT_DIR}/train.jsonl",
    orient="records",
    lines=True
)

validation_dataset.to_json(
    f"{OUTPUT_DIR}/validation.jsonl",
    orient="records",
    lines=True
)

print("\nDataset saved successfully!")

print(f"Training file:   {OUTPUT_DIR}/train.jsonl")
print(f"Validation file: {OUTPUT_DIR}/validation.jsonl")

print("\n" + "=" * 60)
print("SPLIT COMPLETE")
print("=" * 60)