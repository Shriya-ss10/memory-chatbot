# MindFlux

MindFlux is an AI chatbot application that combines **long-term conversational memory** with **local LLM inference and LoRA fine-tuning**.

The application provides three AI model modes:

1. **GPT-4o-mini** — an OpenRouter-based model with long-term memory.
2. **Qwen2.5-0.5B-Instruct** — the original base Qwen model running locally.
3. **JARVIS-Style Assistant** — the Qwen2.5-0.5B-Instruct model with a LoRA adapter fine-tuned for a JARVIS-style personality.

All three models support conversation history through MongoDB. Long-term memory is used only by GPT-4o-mini.

---

# 1. Project Overview

MindFlux combines two major AI concepts:

* **Long-term memory for conversational AI**
* **Fine-tuning a language model using LoRA**

The project demonstrates how different AI models can be integrated into the same chatbot interface while giving each model a different capability.

### Model architecture

```
                         MindFlux
                            │
             ┌──────────────┼──────────────┐
             │              │              │
             ▼              ▼              ▼
       GPT-4o-mini       Qwen2.5-0.5B     JARVIS
             │              │              │
       OpenRouter        Local API       Local API
             │              │              │
      Long-term memory   No memory       No memory
             │                             │
         MongoDB                     Qwen + LoRA
             │                             │
       Embeddings                   Fine-tuned adapter
```

---

# 2. Technologies Used

### Frontend

* HTML
* CSS
* JavaScript

### Backend

* Node.js
* Express.js
* Axios
* MongoDB
* Mongoose

### AI / LLM

* OpenRouter
* GPT-4o-mini
* Qwen2.5-0.5B-Instruct
* Hugging Face Transformers
* PEFT
* LoRA
* FastAPI
* PyTorch

### Database / Memory

* MongoDB Atlas
* Vector embeddings
* MongoDB Vector Search

### Local model environment

* Python
* Python virtual environment
* PyTorch
* AMD ROCm

---

# 3. Project Structure

The important parts of the project are organized approximately as follows:

```
mindflux/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── chatController.js
│   │   ├── conversationController.js
│   │   ├── memoryController.js
│   │   └── messageController.js
│   │
│   ├── models/
│   │   ├── conversationModel.js
│   │   ├── memoryModel.js
│   │   └── messageModel.js
│   │
│   ├── routes/
│   │   ├── chatRoutes.js
│   │   ├── conversationRoutes.js
│   │   ├── memoryRoutes.js
│   │   └── messageRoutes.js
│   │
│   ├── services/
│   │   ├── embeddingService.js
│   │   ├── localModelService.js
│   │   ├── memorySearchService.js
│   │   ├── memoryService.js
│   │   ├── memorySummaryService.js
│   │   └── openRouterService.js
│   │
│   ├── server.js
│   └── .env
│
├── finetuned-model/
│   ├── api/
│   │   └── server.py
│   │
│   ├── models/
│   │   └── jarvis-lora/
│   │
│   ├── dataset/
│   │   └── jarvis/
│   │       ├── train_chat.jsonl
│   │       ├── train.jsonl
│   │       ├── validation_chat.jsonl
│   │       └── validation.jsonl
│   │
│   └── .venv/
│
└── frontend/
    ├── index.html
    ├── style.css
    └── script.js
```

The exact contents may vary depending on the current project files.

---

# 4. Requirements

Before running the project, install/have access to:

* Node.js
* npm
* Python 3.11+
* MongoDB Atlas account and cluster
* OpenRouter API key
* Git
* A system capable of running the local Qwen model

The local model environment also requires the appropriate PyTorch installation for the available hardware.

---

# 5. Environment Variables

The backend requires a `.env` file inside the `backend` directory.

The MongoDB connection string must be available through:

```
MONGODB_URI
```

The OpenRouter service also requires the API key/configuration used by the project's OpenRouter service.

Do **not** commit `.env` or API keys to GitHub.

A typical setup is:

```
backend/
└── .env
```

Make sure the MongoDB Atlas cluster allows connections from the network/IP address being used.

---

# 6. Running the Project

The project has three parts that need to be available:

1. MongoDB Atlas
2. Node.js backend
3. Local Python model API

The frontend then communicates with the Node.js backend.

---

## Step 1 — Start MongoDB Atlas

Make sure your MongoDB Atlas cluster is available.

Also check:

**MongoDB Atlas → Network Access → IP Access List**

Your current public IP address must be allowed to connect to the cluster.

If you change networks, such as moving between home Wi-Fi, college Wi-Fi, and office Wi-Fi, your public IP may change.

---

## Step 2 - Start the Node.js Backend

Open a terminal.

Navigate to the backend folder:

```cmd
cd C:\Users\<your-username>\...\mindflux\backend
```

Install dependencies if this is the first setup:

```cmd
npm install
```

Start the development server:

```cmd
npm run dev
```

The backend should start on:

```
http://localhost:5000
```

A successful startup should show something similar to:

```
MongoDB connected successfully
Server running on port 5000
```

The backend provides the main application API.

---

## Step 3 - Start the Local Qwen/JARVIS API

Open a **second terminal**.

Navigate to the fine-tuning/local-model directory:

```cmd
cd C:\Users\<your-username>\...\mindflux\finetuned-model
```

Activate the Python virtual environment:

### Windows CMD

```cmd
.venv\Scripts\activate
```

If the environment is located using the project's path:

```cmd
.\.venv\Scripts\activate
```

After activation, the terminal should show the virtual environment name, for example:

```
(.venv)
```

Start the FastAPI server:

```cmd
python -m uvicorn api.server:app --host 127.0.0.1 --port 8000
```

The local model API runs on:

```
http://127.0.0.1:8000
```

The root endpoint can be used to check whether it is running:

```
http://127.0.0.1:8000/
```

It should return:

```json
{
  "message": "Local Qwen/JARVIS API is running"
}
```

---

# 7. Start the Frontend

Open the frontend using the project's normal static HTML setup.

For example, if using VS Code with Live Server, open:

```
frontend/index.html
```

and launch it with **Live Server**.

The frontend communicates with the Node.js backend at:

```
http://localhost:5000
```

---

# 8. Running MindFlux

Once all required services are running:

```
MongoDB Atlas
     │
     ▼
Node.js / Express
     │
     ├──────────────► OpenRouter ──► GPT-4o-mini
     │
     └──────────────► FastAPI ─────► Qwen / JARVIS
                                      │
                                      ▼
                                 Local model
```

The user can then select one of the three models from the model selector.

---

# 9. The Three Models

## 9.1 GPT-4o-mini — Memory Model

The first model is GPT-4o-mini accessed through OpenRouter.

This model is responsible for the project's **long-term memory system**.

Unlike the local Qwen models, GPT-4o-mini can use information stored about the user across conversations.

For example:

```
User:
I'm studying Computer Science.

Later:

User:
What should I focus on for my studies?
```

The memory system can retrieve the stored information that the user studies Computer Science and provide it to the model as relevant context.

---

## 9.2 Qwen2.5-0.5B-Instruct — Base Model

The second model is the original:

```
Qwen/Qwen2.5-0.5B-Instruct
```

It runs locally through the FastAPI server.

This model does **not** use the long-term memory system.

It receives:

* The current user message
* Recent conversation history

and generates a response locally.

Therefore, its behavior demonstrates the difference between:

```
Conversation history
```

and:

```
Long-term memory
```

Conversation history allows the model to understand the current conversation, while long-term memory stores selected user information that can be used across conversations.

---

## 9.3 JARVIS-Style Assistant — Fine-Tuned Model

The third model uses the same Qwen2.5-0.5B-Instruct base model, but with a trained **LoRA adapter**.

```
Qwen2.5-0.5B-Instruct
            +
       JARVIS LoRA
            │
            ▼
    JARVIS-style model
```

The purpose of this model is to demonstrate **model fine-tuning and personality adaptation**.

The fine-tuned model produces responses with a JARVIS-inspired style, such as:

* Formal wording
* Assistant-like behavior
* "Sir" style addressing
* Dry/witty responses
* System-assistant roleplay
* JARVIS-style personality

This is a **persona/roleplay implementation**. It does not mean the model is actually connected to Iron Man systems or real-world infrastructure.

---

# 10. Long-Term Memory System

The long-term memory system is one of the main components of MindFlux.

Its purpose is to allow the chatbot to remember stable information about the user between conversations.

The memory pipeline is approximately:

```
User message
     │
     ▼
Memory extraction
     │
     ▼
Memory decision
     │
     ├── IGNORE
     ├── ADD
     ├── UPDATE
     └── DELETE
     │
     ▼
MongoDB
     │
     ▼
Embedding
     │
     ▼
Vector search
     │
     ▼
Relevant memories
     │
     ▼
GPT-4o-mini
```

---

# 11. Memory Extraction

When the user sends a message, the memory system determines whether the message contains information that should be remembered.

For example:

```
I'm in my final year.
```

can become a memory such as:

```
education_level → final year
```

If the user later says:

```
I'm actually a graduate now.
```

the system can recognize that this is a change to an existing memory and update it.

The system supports different memory actions:

```
ADD
UPDATE
IGNORE
DELETE
```

This prevents every message from automatically becoming a new memory.

---

# 12. Semantic Memory Matching

The memory system uses embeddings rather than relying only on exact keyword matching.

The embedding service generates vector representations of memories.

For example:

```
education_level: final year
```

and a later message such as:

```
I am currently in my fourth year.
```

can be semantically related even though the wording is different.

The vectors allow MongoDB Vector Search to retrieve memories based on semantic similarity.

This makes the memory system more flexible than a simple keyword lookup.

---

# 13. Memory Updates

The system also distinguishes between information that is genuinely new and information that is a change to something already stored.

For a single-valued memory:

```
education_level → final year
```

a semantically equivalent statement should not create another duplicate memory.

A genuine change:

```
education_level → graduate
```

should update the existing memory.

For multi-valued information, such as favorite programming languages, multiple values can be stored when appropriate.

---

# 14. Memory Retrieval

When GPT-4o-mini receives a new user message, the system searches MongoDB for relevant memories.

For example:

```
User:
What programming language should I use for my project?
```

The memory system can retrieve relevant information such as:

```
preferred_language → Java
```

The relevant memories are then inserted into the AI's context.

The model is instructed to:

* Use relevant memories
* Ignore irrelevant memories
* Not reveal the memory system unless asked

This keeps memory retrieval contextual rather than blindly injecting every stored memory into every response.

---

# 15. Conversation History

Conversation history is separate from long-term memory.

Messages are stored in MongoDB using the conversation and message models.

For local Qwen/JARVIS requests, recent messages are sent to the local model:

```
Previous conversation
        +
Current message
        ↓
Local Qwen model
        ↓
Response
```

The local models therefore have conversational context, but they do not have access to the GPT long-term memory system.

---

# 16. Backend Request Flow

The main chat request is handled by:

```
chatController.js
```

The backend first validates:

* Message
* Conversation ID
* Selected model
* Message length

It then loads the conversation and recent messages.

The selected model determines which processing path is used.

### Qwen / JARVIS

```
Frontend
   ↓
Node.js backend
   ↓
localModelService.js
   ↓
FastAPI
   ↓
Qwen / JARVIS model
   ↓
Node.js
   ↓
MongoDB
   ↓
Frontend
```

### GPT-4o-mini

```
Frontend
   ↓
Node.js backend
   ↓
Memory retrieval
   ↓
GPT-4o-mini via OpenRouter
   ↓
Memory extraction
   ↓
MongoDB memory update
   ↓
Response
   ↓
Frontend
```

---

# 17. Local Model API

The local models are served using FastAPI.

The API accepts:

```json
{
  "message": "user message",
  "model": "qwen",
  "previousMessages": []
}
```

The supported model values are:

```
qwen
jarvis
```

The FastAPI server loads the Qwen tokenizer and base model.

The JARVIS model loads the LoRA adapter on top of the base model.

---

# 18. How Qwen and JARVIS Share the Same Base Model

The JARVIS model is not a completely separate large language model.

It uses:

```
Qwen2.5-0.5B-Instruct
```

as the base model and applies the trained LoRA adapter.

Conceptually:

```
Base Qwen
   │
   ├── No adapter
   │      ↓
   │    Qwen
   │
   └── JARVIS LoRA adapter
          ↓
        JARVIS
```

This allows both model modes to be provided from the same base model while producing different behavior.

---

# 19. LoRA Fine-Tuning

LoRA stands for **Low-Rank Adaptation**.

Instead of updating all parameters of the base language model, LoRA trains a relatively small set of additional parameters.

The project uses:

```
Base model:
Qwen/Qwen2.5-0.5B-Instruct

LoRA rank:
16

LoRA alpha:
32

LoRA dropout:
0.05

Target modules:
q_proj
v_proj
```

This makes fine-tuning more practical on limited hardware.

The trained adapter is stored in:

```
finetuned-model/models/jarvis-lora
```

---

# 20. Fine-Tuning Dataset

The JARVIS model was fine-tuned using a dataset containing instruction/response examples designed to teach the desired assistant behavior.

The dataset contains approximately:

```
1935 examples
```

The dataset was split into:

```
Training:   1741
Validation: 194
```

Validation checks included:

* Structural validation
* Duplicate checking
* Empty field checking
* Instruction/response validation
* Dataset consistency

The final training configuration used:

```
Epochs:              3
Learning rate:       2e-4
Maximum sequence:    512
Batch size:          1
Gradient accumulation: 4
LoRA rank:           16
LoRA alpha:          32
LoRA dropout:        0.05
```

The training completed successfully and produced the LoRA adapter used by the local JARVIS API.

The original training dataset is not required to be exposed publicly with the application. If redistribution rights are not established for any source material, the dataset should remain private.

---

# 21. Base Model vs Fine-Tuned Model

The project demonstrates the difference between a base language model and a fine-tuned model.

### Base Qwen

```
Qwen2.5-0.5B-Instruct
        ↓
Generic assistant behavior
```

### JARVIS

```
Qwen2.5-0.5B-Instruct
        +
JARVIS LoRA adapter
        ↓
JARVIS-style behavior
```

The underlying base model remains the same.

The LoRA adapter changes the model's learned behavior toward the target style.

---

# 22. Why Three Models?

Having three model modes makes it possible to compare different AI capabilities within the same application.

| Model        | Runs Where | Long-Term Memory | Fine-Tuned | Main Purpose           |
| ------------ | ---------- | ---------------: | ---------: | ---------------------- |
| GPT-4o-mini  | OpenRouter |              Yes |         No | Memory-enabled chatbot |
| Qwen2.5-0.5B | Local      |               No |         No | Base local LLM         |
| JARVIS       | Local      |               No |        Yes | Fine-tuned persona     |

This also demonstrates that **memory and fine-tuning are different techniques**.

Memory changes what information the system can retrieve about the user.

Fine-tuning changes how the model behaves.

---

# 23. Memory vs Fine-Tuning

These two concepts are intentionally combined in MindFlux but serve different purposes.

### Long-term memory

Answers:

> "What should the AI remember about the user?"

Example:

```
User prefers Java.
```

The information is stored externally in MongoDB and can be retrieved later.

### Fine-tuning

Answers:

> "How should the model behave or respond?"

Example:

```
Formal JARVIS-style assistant
```

The behavior is learned through the LoRA adapter.

Therefore:

```
Memory
→ external persistent information

Fine-tuning
→ learned model behavior
```

---

# 24. Security and Reliability

The backend includes basic reliability and security measures such as:

* Request validation
* Message length limits
* Chat rate limiting
* Environment variables for secrets
* MongoDB validation through Mongoose
* Separate local model API
* Error handling for backend and model requests

The chat endpoint is rate limited to prevent excessive requests.

User messages are also limited to a maximum length of 5000 characters.

Secrets such as MongoDB credentials and OpenRouter API keys must never be committed to the repository.

---

# 25. Important Ports

| Service                 |                                   Port |
| ----------------------- | -------------------------------------: |
| Frontend                | Depends on static server / Live Server |
| Node.js Backend         |                                 `5000` |
| Local FastAPI Model API |                                 `8000` |
| MongoDB Atlas           |                          Cloud service |

The Node.js backend communicates with the local model API using:

```
http://127.0.0.1:8000/chat
```

---

# 26. Quick Start

For someone who already has the project configured, the shortest startup procedure is:

### Terminal 1 — Backend

```cmd
cd <project>\backend
npm run dev
```

### Terminal 2 — Local Models

```cmd
cd <project>\finetuned-model
.\.venv\Scripts\activate
python -m uvicorn api.server:app --host 127.0.0.1 --port 8000
```

### Browser

Open the frontend through the project's static frontend setup.

Make sure MongoDB Atlas is reachable before using the application.

---

# 27. Troubleshooting

### MongoDB connection failed

If the backend shows:

```
Could not connect to any servers in your MongoDB Atlas cluster
```

check:

1. MongoDB Atlas cluster is running.
2. `MONGODB_URI` is correct.
3. Your current IP address is allowed in Atlas Network Access.
4. Your internet connection is working.

Your public IP can change when switching networks, so the IP address may need to be added again.

---

### Backend is not reachable

If the frontend shows an error and:

```
http://localhost:5000
```

does not respond, check whether the backend terminal is still running.

The backend must successfully connect to MongoDB before the Express server starts listening.

---

### Local model is unavailable

If Qwen or JARVIS does not respond, check the second terminal.

The FastAPI server should be running at:

```
http://127.0.0.1:8000
```

Make sure the Python virtual environment is activated and the required model files are available.

---

# 28. Project Concept in One View

```
                    ┌──────────────────────┐
                    │       MindFlux       │
                    └──────────┬───────────┘
                               │
                         Frontend UI
                               │
                               ▼
                    ┌──────────────────────┐
                    │   Node.js / Express  │
                    └──────────┬───────────┘
                               │
             ┌─────────────────┼─────────────────┐
             │                 │                 │
             ▼                 ▼                 ▼
        GPT-4o-mini        Local Qwen        Local JARVIS
             │                 │                 │
        OpenRouter         FastAPI            FastAPI
             │                 │                 │
             ▼                 ▼                 ▼
       Memory System       Base Model      LoRA Adapter
             │
             ▼
      Embeddings + MongoDB
             │
             ▼
      Semantic Retrieval
```

MindFlux therefore demonstrates two complementary approaches to improving conversational AI:

```
Persistent external memory
            +
Model fine-tuning
            ↓
      Different AI capabilities
      within one application
```

---

# 29. Final Summary

MindFlux is a multi-model AI chatbot that combines:

* A cloud-based GPT-4o-mini chatbot with semantic long-term memory
* A locally running Qwen2.5-0.5B base model
* A locally running JARVIS-style Qwen model fine-tuned using LoRA
* MongoDB-based conversation persistence
* Embedding-based semantic memory retrieval
* A Node.js/Express backend
* A FastAPI local inference server
* A simple HTML/CSS/JavaScript frontend

The project demonstrates the difference between **conversation history, long-term memory, and fine-tuning**, while integrating all three model experiences into a single application.