import json

INPUT_FILES = {
    "train": "dataset/jarvis/train.jsonl",
    "validation": "dataset/jarvis/validation.jsonl",
}

OUTPUT_FILES = {
    "train": "dataset/jarvis/train_chat.jsonl",
    "validation": "dataset/jarvis/validation_chat.jsonl",
}


def convert_file(input_path, output_path):
    count = 0

    with open(input_path, "r", encoding="utf-8") as infile, \
        open(output_path, "w", encoding="utf-8") as outfile:

        for line in infile:
            example = json.loads(line)

            converted = {
                "messages": [
                    {
                        "role": "user",
                        "content": example["instruction"]
                    },
                    {
                        "role": "assistant",
                        "content": example["response"]
                    }
                ]
            }

            outfile.write(
                json.dumps(
                    converted,
                    ensure_ascii=False
                ) + "\n"
            )

            count += 1

    return count


print("=" * 60)
print("CONVERTING JARVIS DATASET")
print("=" * 60)

for split in ["train", "validation"]:
    count = convert_file(
        INPUT_FILES[split],
        OUTPUT_FILES[split]
    )

    print(f"{split.capitalize()}: {count} examples")

print("\nConversion complete!")
print("=" * 60)