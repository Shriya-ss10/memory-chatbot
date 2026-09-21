from datasets import load_dataset
from collections import Counter

DATASET_NAME = "roger33303/jarvis-dataset"

print("Loading JARVIS dataset...")
dataset = load_dataset(DATASET_NAME)

train = dataset["train"]

print("\n" + "=" * 60)
print("DATASET QUALITY CHECK")
print("=" * 60)

print(f"Total examples: {len(train)}")
print(f"Columns: {train.column_names}")

# --------------------------------------------------
# 1. EMPTY VALUES
# --------------------------------------------------

empty_instructions = []
empty_responses = []

for i, example in enumerate(train):
    instruction = example["instruction"]
    response = example["response"]

    if not isinstance(instruction, str) or not instruction.strip():
        empty_instructions.append(i)

    if not isinstance(response, str) or not response.strip():
        empty_responses.append(i)

print("\n--- Empty Values ---")
print(f"Empty instructions: {len(empty_instructions)}")
print(f"Empty responses: {len(empty_responses)}")

# --------------------------------------------------
# 2. DUPLICATE INSTRUCTIONS
# --------------------------------------------------

instructions = [
    example["instruction"].strip().lower()
    for example in train
]

instruction_counts = Counter(instructions)

duplicate_instructions = {
    text: count
    for text, count in instruction_counts.items()
    if count > 1
}

print("\n--- Duplicate Instructions ---")
print(f"Unique instructions: {len(instruction_counts)}")
print(f"Duplicate instruction groups: {len(duplicate_instructions)}")

# --------------------------------------------------
# 3. DUPLICATE INSTRUCTION + RESPONSE PAIRS
# --------------------------------------------------

pairs = [
    (
        example["instruction"].strip().lower(),
        example["response"].strip().lower()
    )
    for example in train
]

pair_counts = Counter(pairs)

duplicate_pairs = {
    pair: count
    for pair, count in pair_counts.items()
    if count > 1
}

print("\n--- Duplicate Pairs ---")
print(f"Duplicate instruction-response pairs: {len(duplicate_pairs)}")

# --------------------------------------------------
# 4. LENGTH STATISTICS
# --------------------------------------------------

instruction_lengths = [
    len(example["instruction"].split())
    for example in train
]

response_lengths = [
    len(example["response"].split())
    for example in train
]

print("\n--- Length Statistics ---")

print(
    f"Instruction words: "
    f"min={min(instruction_lengths)}, "
    f"max={max(instruction_lengths)}, "
    f"average={sum(instruction_lengths) / len(instruction_lengths):.1f}"
)

print(
    f"Response words: "
    f"min={min(response_lengths)}, "
    f"max={max(response_lengths)}, "
    f"average={sum(response_lengths) / len(response_lengths):.1f}"
)

# --------------------------------------------------
# 5. VERY SHORT EXAMPLES
# --------------------------------------------------

short_examples = []

for i, example in enumerate(train):
    instruction_words = len(example["instruction"].split())
    response_words = len(example["response"].split())

    if instruction_words <= 2 or response_words <= 2:
        short_examples.append(i)

print("\n--- Very Short Examples ---")
print(f"Examples with <=2 words in either side: {len(short_examples)}")

# --------------------------------------------------
# 6. VERY LONG EXAMPLES
# --------------------------------------------------

long_examples = []

for i, example in enumerate(train):
    total_words = (
        len(example["instruction"].split())
        + len(example["response"].split())
    )

    if total_words > 400:
        long_examples.append(i)

print("\n--- Very Long Examples ---")
print(f"Examples with >400 total words: {len(long_examples)}")

# --------------------------------------------------
# 7. SUSPICIOUS QUOTE CHARACTERS
# --------------------------------------------------

quote_issues = []

for i, example in enumerate(train):
    instruction = example["instruction"]
    response = example["response"]

    if '"' in instruction or '"' in response:
        quote_issues.append(i)

print("\n--- Quote Character Check ---")
print(f"Examples containing double quotes: {len(quote_issues)}")

# --------------------------------------------------
# 8. SHOW SAMPLE SHORT EXAMPLES
# --------------------------------------------------

print("\n" + "=" * 60)
print("SAMPLE SHORT EXAMPLES")
print("=" * 60)

for i in short_examples[:10]:
    example = train[i]

    print(f"\n--- Example {i + 1} ---")
    print("Instruction:", example["instruction"])
    print("Response:", example["response"])

# --------------------------------------------------
# FINAL
# --------------------------------------------------

print("\n" + "=" * 60)
print("QUALITY CHECK COMPLETE")
print("=" * 60)