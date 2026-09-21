import json

FILES = [
    "dataset/jarvis/train_chat.jsonl",
    "dataset/jarvis/validation_chat.jsonl",
]

total = 0
errors = 0

print("=" * 60)
print("JARVIS CHAT DATASET VALIDATION")
print("=" * 60)

for file_path in FILES:

    print(f"\nChecking: {file_path}")

    file_count = 0

    with open(file_path, "r", encoding="utf-8") as file:

        for line_number, line in enumerate(file, start=1):

            try:
                example = json.loads(line)

                if "messages" not in example:
                    print(f"ERROR line {line_number}: missing messages")
                    errors += 1
                    continue

                messages = example["messages"]

                if len(messages) != 2:
                    print(
                        f"ERROR line {line_number}: "
                        f"expected 2 messages"
                    )
                    errors += 1
                    continue

                if messages[0]["role"] != "user":
                    print(
                        f"ERROR line {line_number}: "
                        f"first message is not user"
                    )
                    errors += 1
                    continue

                if messages[1]["role"] != "assistant":
                    print(
                        f"ERROR line {line_number}: "
                        f"second message is not assistant"
                    )
                    errors += 1
                    continue

                if not messages[0]["content"].strip():
                    print(
                        f"ERROR line {line_number}: "
                        f"empty user content"
                    )
                    errors += 1
                    continue

                if not messages[1]["content"].strip():
                    print(
                        f"ERROR line {line_number}: "
                        f"empty assistant content"
                    )
                    errors += 1
                    continue

                file_count += 1
                total += 1

            except json.JSONDecodeError:
                print(
                    f"ERROR line {line_number}: "
                    f"invalid JSON"
                )
                errors += 1

    print(f"Valid examples: {file_count}")

print("\n" + "=" * 60)
print("VALIDATION RESULT")
print("=" * 60)

print(f"Total valid examples: {total}")
print(f"Errors: {errors}")

if errors == 0:
    print("\nDataset is ready for training!")
else:
    print("\nDataset needs fixing before training.")

print("=" * 60)