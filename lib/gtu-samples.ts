import { GTUSampleNote } from "./types";

export const GTU_SAMPLE_NOTES: GTUSampleNote[] = [
  {
    id: "gtu-ai-product-sem5",
    title: "AI Product Design: Mid-Sem Syllabus (GP Gandhinagar)",
    subject: "AI Product Design",
    code: "DI05016021 (Sem 5 IT)",
    summary: "Mid-Sem Portion: Ch 1 (GenAI & LLMs), Ch 2 (Design Thinking & Personas), Ch 3 (MVP & APIs), Ch 4 (Chatbots & Deepfakes).",
    syllabusHint: "Government Polytechnic Gandhinagar IT Dept. Portion: Chapters 1 to 4, 5.1 & 6.1.1.",
    notesContent: `GOVERNMENT POLYTECHNIC GANDHINAGAR
Information Technology Department
MID-SEMESTER SYLLABUS – SEMESTER 5
Subject: AI Product Design | Subject Code: DI05016021
Academic Year: 2026–27 | Portion: Chapter 1 to 4, 5.1 and 6.1.1

CHAPTER 1: FUNDAMENTALS OF AI PRODUCTS & EMERGING AI SYSTEMS
1.1 Introduction to AI products
1.2 Difference between AI tool and AI product: An AI tool performs an isolated task (e.g. grammar check), whereas an AI product delivers an end-to-end solution with continuous learning and user workflow integration.
1.3 4 Core Components of AI systems:
- Data: Training datasets, runtime user inputs, feature representations.
- Model: Mathematical algorithms (e.g., Transformer, LLM, Classifier) predicting outputs.
- Interface: UI/UX allowing human users to interact, prompt, and inspect outputs.
- Feedback loop: User feedback (likes, edits, corrections) used to fine-tune and retrain the model.
1.4 Overview of Generative AI: AI that creates new content (text, code, image, audio) rather than just classifying existing data.
1.5 Introduction to Large Language Models (LLMs): Transformer models trained on vast text corpora to understand semantics and generate human-like text.
1.6 Types of AI models: Text, Image, Speech, Embeddings.
1.7 Generative AI vs Analytical AI: Analytical AI analyzes patterns in existing data to classify or predict (e.g. spam filter, fraud detection). Generative AI produces net-new novel content.
1.8 AI model selection: Choosing latency, accuracy, cost per token, and context window.
1.9 Multi-Agent AI: Systems where multiple specialized AI agents collaborate with distinct roles.
1.10 Human-in-the-loop systems (HITL): Critical workflows where humans review, approve, or correct AI outputs before execution.

CHAPTER 2: DESIGN THINKING & HUMAN-CENTRED AI
2.1 Introduction to Design Thinking (5 Stages: Empathize, Define, Ideate, Prototype, Test).
2.2 Empathy Mapping: Visualizing what users Say, Think, Do, and Feel to uncover unmet emotional and functional needs.
2.3 User Persona Development: Semi-fictional representations of ideal users based on behavioral data and goals.
2.4 Problem Statement Writing: Point of View (POV) formula: [User] needs [Need] because [Surprising Insight].
2.5 Customer Journey Mapping: Timeline of user touchpoints, emotions, and friction areas across the product experience.
2.6 UX Principles for AI: Transparent confidence levels, graceful degradation, forgiving input error handling, clear feedback mechanisms.
2.7 Explainable AI (XAI): Providing human-understandable rationale for why an AI decision was reached.

CHAPTER 3: AI PRODUCT STRATEGY & OPENAI INTEGRATION
3.1 Minimum Viable Product (MVP): The simplest version of a product released to validate customer hypotheses with least development effort.
3.2 AI Monetization Models: Subscription (SaaS), Pay-per-token/usage, Freemium with premium AI tiers.
3.3 API Concept: Application Programming Interface allowing software components to communicate via standard HTTP requests.
3.4 AI APIs & Tokens: OpenAI/Gemini API endpoints, prompt tokens, completion tokens, rate limits, and context window limits.
3.5 API Key Security: Never expose keys in client-side code; always use server environment variables (.env) and backend proxies.
3.6 Cost Awareness: Calculating cost = (Input Tokens * Price) + (Output Tokens * Price).

CHAPTER 4: AI IN SOCIAL MEDIA & DIGITAL EXPERIENCE
4.1 AI Recommendation Systems: Collaborative filtering and content-based filtering algorithms.
4.2 AI Chatbots: Conversational agents handling customer queries, intent recognition, retrieval-augmented generation (RAG).
4.3 Risks: Deepfakes, synthetic misinformation, hallucinated answers, bot networks, privacy violations.
4.4 Prototyping Tools: No-code AI tools, prompt engineering playgrounds, interactive Figma UI prototypes.
CHAPTER 5 & 6: Data Privacy Concepts & Data Breaches.`,
  },
  {
    id: "gtu-os-sem4",
    title: "OS: Deadlocks & Process Scheduling",
    subject: "Operating Systems",
    code: "GTU 4341601",
    summary: "Deadlock 4 Coffman conditions, Banker's algorithm safe state, CPU scheduling (Round Robin & SJF).",
    syllabusHint: "Unit 3 (Deadlocks): 7 Marks question guaranteed. Unit 2 (CPU Scheduling): 7 Marks numerical question.",
    notesContent: `GTU DIPLOMA IT - SEMESTER 4
SUBJECT: OPERATING SYSTEMS (4341601)
CHAPTER 3: DEADLOCKS & CHAPTER 2: CPU SCHEDULING ALGORITHMS

1. WHAT IS A DEADLOCK?
A deadlock is a situation where two or more processes are unable to proceed because each is waiting for a resource that the other process holds.

2. COFFMAN CONDITIONS (4 NECESSARY CONDITIONS FOR DEADLOCK):
Deadlock can arise if and only if all four conditions hold simultaneously:
- Mutual Exclusion: At least one resource must be non-shareable. Only one process can use the resource at a time.
- Hold and Wait: A process must currently be holding at least one resource and waiting to acquire additional resources held by other processes.
- No Preemption: Resources cannot be forcibly taken away from a process. They can only be released voluntarily.
- Circular Wait: A closed chain of processes exists such that each process holds at least one resource needed by the next process in the chain.

3. DEADLOCK AVOIDANCE: BANKER'S ALGORITHM
Proposed by Dijkstra. Checks whether allocating resources leaves the system in a "Safe State".
Formula: Need[i, j] = Max[i, j] - Allocation[i, j].

4. CPU SCHEDULING: SHORTEST JOB FIRST (SJF) & ROUND ROBIN (RR)
- SJF: Allocates CPU to process with smallest CPU burst time; optimal minimum average waiting time.
- Round Robin: Uses fixed Time Quantum in a circular FIFO ready queue.`,
  },
  {
    id: "gtu-blockchain-sem6",
    title: "Foundation of Blockchain: Sem 5 Exam Notes (DI05016051)",
    subject: "Foundation of Blockchain",
    code: "DI05016051 (Sem 5 IT)",
    summary: "Complete GTU Notes: Unit 1 (Decentralization & SHA-256), Unit 2 (Bitcoin & UTXO), Unit 3 (Ethereum & Solidity - 30%), Unit 4 (Enterprise & Private Blockchains), Unit 5 (Smart Contract Security & Green Energy).",
    syllabusHint: "GTU Diploma IT Sem 5 Theory (70 Marks). Units 1 to 5 with definitions, real-world examples, diagrams, and Solidity code.",
    notesContent: `Foundation of Blockchain
Subject Code: DI05016051 | Semester 5 | Diploma Information Technology | GTU (w.e.f.
2026-27)
Exam Pattern (Theory - 70 Marks)
Marks Type Theory (ESE) Paper Split Meaning for you
70 marks Remember 24 | Understand
28 | Apply 18
No Analyze / Evaluate /
Create
Learn definitions, short
explanations, and be able to
write small Solidity / Python
programs.
Unit Map: Weightage and Priority
Unit Topic Weightage Hours Priority
1 Foundations of Decentralization 20% 10 Very High
2 Bitcoin and the Proof-of-Work Era 15% 8 High
3 Ethereum and Smart Contracts 30% 12 HIGHEST
4 Enterprise and Private Blockchains 20% 7 Very High
5 Security, Emerging Trends, Green Energy 15% 8 High
How to Read These Notes
• [MUST STUDY] - very likely in the paper; learn definitions, diagrams, and code.
• [IMPORTANT] - regularly asked; learn the key points.
• [GOOD TO KNOW] - lower chance; read once for background.
• Blue box = definition (write it as-is in the exam). Green box = real-life example. Amber box = exam tip.
• Code snippets in Python were tested. Solidity code is written for Solidity 0.8.x - run it once in Remix IDE
(remix.ethereum.org) before your practical exam.

UNIT 1: Foundations of Decentralization
Weightage: 20% | Hours: 10 | Priority: Very High
1.1 Evolution of Money and Centralized vs Decentralized Systems [GOOD TO KNOW]
Money kept changing because people wanted something easier to carry, harder to fake, and more trusted:
Barter (exchange goods) -> Commodity money (gold, silver) -> Paper / fiat money (backed by
government) -> Digital money (bank transfers, UPI, cards) -> Cryptocurrency (Bitcoin, 2009 - no bank in
the middle).
Point Centralized Decentralized
Control One authority (bank, company) Shared among many nodes
Single point of failure Yes - if the server fails, all fails No - other nodes keep working
Trust You trust the authority You trust the code and the majority
Transparency Records are private to the owner Records can be public and verifiable
Speed / cost Fast and cheap to run Slower and costlier (many nodes agree)
Example Bank database, Facebook Bitcoin, Ethereum
REAL-LIFE EXAMPLE: A bank can freeze your account or its server can crash (centralized). In Bitcoin,
thousands of computers keep the same record, so no single company can stop your transaction.
1.2 Cryptographic Hash Functions (SHA-256) and Their Properties [MUST STUDY]
DEFINITION - Hash function: A mathematical function that takes input of any size and produces a
fixed-length output (called hash / digest / fingerprint). SHA-256 always produces 256 bits = 64
hexadecimal characters.
Properties of a cryptographic hash function (write all 6 in exam)
Property Meaning Simple example
Deterministic Same input always gives the same hash hash('Hello') is always the same
Fixed length Any input size gives a 256-bit output 1 word or 1 GB file = 64 hex chars
Fast to compute Hash is quick to calculate Thousands of hashes per second
Pre-image resistance
(one-way)
Cannot get the input back from the hash You cannot rebuild a smoothie into fruits
Avalanche effect Tiny change in input completely changes the hash 'Hello' vs 'hello' - totally different
Collision resistance Practically impossible to find two inputs with the
same hash
Two different files, same fingerprint - not
feasible
REAL-LIFE EXAMPLE: A hash is like a fingerprint of a file. If one letter in a PDF changes, its fingerprint
changes completely, so you can instantly detect tampering.
Uses in blockchain: linking blocks (previous hash), Merkle trees, mining (Proof of Work), creating
addresses from public keys, and checking data integrity.

Python: SHA-256 and the Avalanche Effect (Practical 1)
import hashlib
def sha256(text):
return hashlib.sha256(text.encode()).hexdigest()
h1 = sha256("Hello")
h2 = sha256("hello") # only one letter changed (H -> h)
print(h1) # 185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969
print(h2) # 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
# count how many of the 256 bits changed (avalanche effect)
b1 = bin(int(h1, 16))[2:].zfill(256)
b2 = bin(int(h2, 16))[2:].zfill(256)
print("Bits changed:", sum(x != y for x, y in zip(b1, b2)), "/ 256") # about half (~128)
1.3 Public Key Cryptography and Digital Signatures [MUST STUDY]
DEFINITION - Public-key (asymmetric) cryptography: A system using a key pair: a private key (kept
secret) and a public key (shared with everyone). What one key does, only the other can undo.
Symmetric cryptography, in contrast, uses the same single key for both locking and unlocking.
• Private key = your secret password / pen for signing. Never share it.
• Public key = derived from the private key; used to verify signatures. The address (wallet ID) is made by
hashing the public key.
• You cannot get the private key from the public key (one-way maths, e.g. ECDSA on secp256k1 curve
used by Bitcoin and Ethereum).
DEFINITION - Digital signature: A value created by signing the hash of a message with the sender's
private key. Anyone can verify it using the sender's public key. It proves authenticity (who sent it),
integrity (not changed), and non-repudiation (sender cannot deny).
Step Sender (signs) Receiver (verifies)
1 Write the message / transaction Receive message + signature + sender's public key
2 Hash the message Hash the received message
3 Encrypt the hash with private key = signature Verify signature using public key
4 Send message + signature Match = valid. No match = message changed or fake
REAL-LIFE EXAMPLE: Signing a cheque: your signature proves the cheque is yours. In blockchain,
your private key 'signs' every transaction so nobody else can spend your coins.
Python: Key pair + digital signature (Practical 2) [pip install ecdsa]
from ecdsa import SigningKey, SECP256k1, BadSignatureError
private_key = SigningKey.generate(curve=SECP256k1) # secret key
public_key = private_key.get_verifying_key() # shareable key
message = b"Pay 5 coins to Sita"
signature = private_key.sign(message) # sign
print("Valid:", public_key.verify(signature, message)) # True
try:
public_key.verify(signature, b"Pay 500 coins to Sita") # message tampered
except BadSignatureError:
print("Invalid signature - data was changed!")

1.4 CAP Theorem [IMPORTANT]
DEFINITION - CAP Theorem: A distributed system can guarantee at most two of these three properties
at the same time (when a network partition happens): Consistency, Availability, Partition tolerance.
Letter Meaning
Consistency (C) Every node sees the same, latest data
Availability (A) Every request gets a response (even if data is slightly old)
Partition tolerance (P) System keeps working even if the network splits / messages are lost
Networks always can fail, so P is a must. The real choice is C or A. Bitcoin is usually described as choosing
AP (always available, and nodes become consistent after some time - eventual consistency). A traditional
bank database prefers CP (correctness first).
1.5 Anatomy of a Block [MUST STUDY]
DEFINITION - Block: A container that stores a batch of transactions together with a header containing
its own hash, the hash of the previous block, a timestamp, a nonce, and the Merkle root.
Part Purpose
Data / Transactions The list of transactions (body of the block)
Hash Fingerprint of this block's contents - its unique ID
Previous Hash Hash of the previous block - this links the blocks into a chain
Timestamp When the block was created
Nonce Number miners change to find a valid hash (Proof of Work)
Merkle Root Single hash summarizing all transactions in the block
Difficulty / Target Rule that the block hash must be below a target
The first block is called the Genesis block (its previous hash is 0). Why tampering is detected: if you
change data in Block 2, its hash changes, so Block 3's 'previous hash' no longer matches, and the mismatch
spreads through every later block. An attacker would have to redo all blocks - practically impossible.
Block 0 (Genesis) Block 1 Block 2
+-----------------+ +-----------------+ +-----------------+
| Data: Genesis | | Data: A pays B | | Data: B pays C |
| Prev: 0 |<---| Prev: hash(B0) |<---| Prev: hash(B1) |
| Hash: a1f3... | | Hash: 9c2e... | | Hash: 47bd... |
+-----------------+ +-----------------+ +-----------------+

Python: Mini blockchain (Practical 3)
import hashlib, json, time
class Block:
def __init__(self, index, data, prev_hash):
self.index, self.data, self.prev_hash = index, data, prev_hash
self.timestamp = time.time()
self.hash = self.calculate_hash()
def calculate_hash(self):
s = json.dumps({"i": self.index, "t": self.timestamp,
"d": self.data, "p": self.prev_hash}, sort_keys=True)
return hashlib.sha256(s.encode()).hexdigest()
class Blockchain:
def __init__(self):
self.chain = [Block(0, "Genesis Block", "0")]
def add_block(self, data):
last = self.chain[-1]
self.chain.append(Block(len(self.chain), data, last.hash))
def is_valid(self):
for i in range(1, len(self.chain)):
cur, prev = self.chain[i], self.chain[i - 1]
if cur.hash != cur.calculate_hash(): return False # data changed
if cur.prev_hash != prev.hash: return False # link broken
return True
bc = Blockchain()
bc.add_block("A pays B 5")
bc.add_block("B pays C 2")
print("Valid?", bc.is_valid()) # True
bc.chain[1].data = "A pays B 500" # tamper with Block 1
print("Valid after tampering?", bc.is_valid()) # False
1.6 Merkle Trees and Efficient Data Verification [MUST STUDY]
DEFINITION - Merkle Tree: A binary tree of hashes. Each leaf is the hash of one transaction; each
parent is the hash of its two children joined together; the single hash at the top is the Merkle Root, stored
in the block header.
Merkle Root = H(H12 + H34)
/ \\
H12 = H(H1+H2) H34 = H(H3+H4)
/ \\ / \\
H1=H(T1) H2=H(T2) H3=H(T3) H4=H(T4)
• If the number of transactions is odd, the last hash is duplicated (as in Bitcoin) so pairing works.
• Efficient verification: to prove Transaction T3 is in the block you only need its Merkle proof (H4 and
H12) instead of all transactions - about log2(n) hashes. Light (SPV) wallets use this.
• Any change in one transaction changes its leaf, and therefore the Merkle root - so tampering is instantly
visible.

Python: Merkle root (Practical 4)
import hashlib
def h(x):
return hashlib.sha256(x.encode()).hexdigest()
def merkle_root(transactions):
level = [h(t) for t in transactions] # leaf hashes
while len(level) > 1:
if len(level) % 2 == 1: # odd count: duplicate last
level.append(level[-1])
level = [h(level[i] + level[i + 1]) for i in range(0, len(level), 2)]
return level[0]
print(merkle_root(["T1", "T2", "T3", "T4"]))
print(merkle_root(["T1", "T2", "T3", "TX"])) # one change -> totally different root
1.7 Distributed Ledger Technology (DLT) vs Traditional Databases [MUST STUDY]
DEFINITION - DLT: A database that is shared, replicated and synchronized across many nodes with
no central administrator. Blockchain is one type of DLT (data stored in a chain of blocks).
Feature Traditional Database Blockchain / DLT
Architecture Centralized (client-server) Decentralized / distributed (P2P)
Control One admin No single owner; all nodes follow the same rules
Operations CRUD (create, read, update, delete) Append-only (write and read); no edit / delete
Trust Trust the admin Trust the consensus and cryptography
Tamper resistance Admin can alter records Very hard to alter (hash chain)
Speed and cost Fast, cheap Slower, more storage and energy
Transparency Private Transparent / auditable (in public chains)
Best for Banking apps, e-commerce, general storage Where no single party is trusted
EXAM TIP: Do not say 'blockchain is always better'. Use it only when many parties who do not fully trust
each other need one shared record.
1.8 The Byzantine Generals Problem [MUST STUDY]
DEFINITION - Byzantine Generals Problem: Several generals surround a city and must agree to
attack or retreat at the same time. They talk only through messengers, and some generals may be
traitors who send false messages. How can the loyal generals still reach the same decision?
• It represents a distributed network where some nodes may be faulty or malicious (Byzantine faults) and
messages can be delayed or lied about.
• A system that still works despite this is Byzantine Fault Tolerant (BFT). Classic result: it needs n >= 3f +
1 nodes to tolerate f faulty nodes (e.g. 4 nodes tolerate 1 traitor).
• Bitcoin's solution: Proof of Work - attackers must spend huge computing power, so honest majority
wins. Permissioned systems use BFT algorithms such as PBFT.
REAL-LIFE EXAMPLE: A group of 10 friends must decide a movie by phone messages; a few of them
send different answers to different people. How does the group still agree? That is the Byzantine
problem.

1.9 Peer-to-Peer (P2P) Network Architecture [IMPORTANT]
DEFINITION - P2P network: A network in which every computer (peer / node) is both a client and a
server. There is no central server; peers directly share data and blockchain copies.
Point Client-Server P2P
Central server Yes No
Failure Server down = system down Other peers continue
Scalability Server becomes bottleneck More peers = more capacity
Example Gmail, banking website Bitcoin, BitTorrent
• Full node: stores the entire blockchain and validates all rules.
• Light (SPV) node: stores only block headers, uses Merkle proofs.
• Miner / validator node: creates new blocks.
• New transactions and blocks spread by gossip: each node forwards them to its neighbours.
1.10 Introduction to Consensus Algorithms - Why We Need Agreement [IMPORTANT]
DEFINITION - Consensus: The process by which all nodes of a distributed network agree on a single,
valid state of the ledger without trusting a central authority.
• Prevent double spending: spending the same coin twice must be blocked.
• Agree on order of transactions and blocks.
• Stop malicious nodes from forcing false data (Byzantine problem).
• Common algorithms: Proof of Work (PoW), Proof of Stake (PoS), PBFT, Proof of Authority, Raft (used
in Hyperledger).
Likely Exam Questions
1. Define hash function. Explain any four properties of SHA-256. (4 marks)
2. Explain digital signature with a diagram / steps. (4 marks)
3. Draw and explain the structure of a block and how blocks are linked. (4 marks)
4. Explain Merkle tree with an example and its advantage. (4 marks)
5. Differentiate between DLT and traditional database. (3 marks)
6. Explain the Byzantine Generals Problem. How does blockchain solve it? (4 marks)
7. State the CAP theorem. (3 marks)
8. Write a Python program to show the avalanche effect / link two blocks. (Apply, 4 marks)

UNIT 2: Bitcoin and the Proof-of-Work Era
Weightage: 15% | Hours: 8 | Priority: High
2.1 UTXO Model vs Account Model [MUST STUDY]
DEFINITION - UTXO (Unspent Transaction Output): In Bitcoin there are no account balances. Your
'balance' is the sum of all unspent outputs of earlier transactions that you can unlock with your private
key.
• A transaction consumes whole UTXOs as inputs and creates new UTXOs as outputs.
• You cannot spend part of a UTXO. The remainder comes back to you as a change output (small leftover
is the miner fee).
REAL-LIFE EXAMPLE: You hold one Rs 500 note (a UTXO) and pay Rs 200. You give the full note and
get Rs 300 back as change. Bitcoin works the same way: Ram has a 5 BTC UTXO, pays Sita 2 BTC ->
outputs: 2 BTC to Sita + about 3 BTC change to Ram (minus fee).
Point UTXO Model (Bitcoin) Account Model (Ethereum)
Balance Sum of unspent outputs Single number stored in the account
Analogy Cash notes and coins Bank account
State Stateless outputs, easy to verify in parallel Global state (balance, nonce, code, storage)
Replay protection Each UTXO can be spent only once Uses a per-account nonce
Privacy Better - new address per change Lower - same address reused
Smart contracts Limited scripting Rich smart contracts
2.2 Bitcoin Wallets: Hot vs Cold Storage and Seed Phrases [IMPORTANT]
DEFINITION - Wallet: Software or hardware that stores your private keys (not the coins themselves -
coins live on the blockchain) and lets you sign transactions.
Point Hot Wallet Cold Wallet
Connection Connected to internet Offline
Examples MetaMask, mobile / web wallets, exchange
wallets
Hardware wallet (Ledger, Trezor), paper wallet
Convenience Very easy, fast Less convenient
Security Lower - hackers, malware Higher
Best for Small daily amounts Large long-term savings
Seed phrase (mnemonic / recovery phrase)
• A list of 12 or 24 simple words (BIP-39 standard) that represent your wallet's master secret.
• The words are converted into a master seed, from which a hierarchical deterministic (HD) wallet
(BIP-32/44) generates unlimited private / public keys and addresses in a fixed order - so one phrase
restores everything.
• Rules: write it on paper, store offline, never take a screenshot, never share it. Anyone with the phrase
owns your funds; if you lose it and your device, funds are gone forever.

EXAM TIP: 'Not your keys, not your coins' - whoever holds the private key / seed phrase controls the
coins.
Python: Seed phrase to keys (Practical 6) [pip install mnemonic ecdsa]
from mnemonic import Mnemonic
from ecdsa import SigningKey, SECP256k1
import hashlib
mnemo = Mnemonic("english")
words = mnemo.generate(strength=128) # 128 bits of randomness -> 12 words
print("Seed phrase:", words)
seed = mnemo.to_seed(words, passphrase="") # 64-byte seed (PBKDF2, 2048 rounds)
# SIMPLIFIED demo: real wallets use BIP-32/44 derivation paths (m/44'/0'/0'/0/0)
private_key = hashlib.sha256(seed).digest()
sk = SigningKey.from_string(private_key, curve=SECP256k1)
print("Public key:", sk.get_verifying_key().to_string().hex())
# same words -> same seed -> same keys (this is how wallet recovery works)
print("Recovered same seed:", mnemo.to_seed(words) == seed)
2.3 Proof of Work (PoW) and Difficulty [MUST STUDY]
DEFINITION - Proof of Work: A consensus method where miners compete to solve a computationally
hard puzzle: find a number (nonce) such that the hash of the block header is below a target (i.e.,
starts with many zeros). The first miner to solve it adds the block and gets the reward.
• Finding the nonce is hard (trial and error), but verifying it is easy (one hash).
• Difficulty = how hard the puzzle is (how small the target is). Bitcoin adjusts difficulty every 2016 blocks
(about 2 weeks) so that a new block appears about every 10 minutes, no matter how many miners join.
• Security: to rewrite history an attacker must redo the work of all later blocks - too costly.
Python: Mining with a nonce (Practical 5)
import hashlib
def mine(data, difficulty):
prefix = "0" * difficulty # e.g. difficulty 4 -> hash must start with 0000
nonce = 0
while True:
digest = hashlib.sha256(f"{data}{nonce}".encode()).hexdigest()
if digest.startswith(prefix):
return nonce, digest
nonce += 1
nonce, digest = mine("Block 1: A pays B 5", 4)
print("Nonce:", nonce) # e.g. 74843
print("Hash :", digest) # 0000da374b04be40...
# Try difficulty 5 or 6: time needed grows about 16x per extra zero.
2.4 Life Cycle of a Transaction (Mempool to Block) [MUST STUDY]
1. Create: user creates a transaction (inputs, outputs, fee).
2. Sign: wallet signs it with the private key (digital signature).
3. Broadcast: sent to nearby nodes, which forward it (gossip).
4. Validate: each node checks signature, that inputs are unspent (no double spend), and format rules.
5. Mempool: valid but unconfirmed transactions wait in the memory pool of nodes.
6. Selection: miners pick transactions, usually those with the highest fees, and build a candidate block.
7. Mine: the miner solves the PoW puzzle.
8. Propagate: the new block is broadcast; nodes verify it and add it to their chain.

9. Confirmations: each new block on top adds a confirmation; about 6 confirmations is treated as final.
2.5 Mining Incentives: Block Rewards and Halving [MUST STUDY]
• Miner income = block reward (newly created coins, in the coinbase transaction) + transaction fees.
• Halving: the block reward is cut in half every 210,000 blocks (about 4 years).
• Reward history: 50 BTC (2009) -> 25 -> 12.5 -> 6.25 -> 3.125 BTC (April 2024).
• Maximum supply = 21 million BTC; the last coin is expected around the year 2140, after which miners
live on fees.
• Purpose: controls inflation and makes Bitcoin scarce (like gold).
2.6 Proof of Stake (PoS) - Energy Efficiency and Slashing [MUST STUDY]
DEFINITION - Proof of Stake: A consensus method where validators lock up (stake) their own coins
as collateral and are chosen (pseudo-randomly, weighted by stake) to propose and attest to new blocks.
No heavy mining is needed.
• Energy efficient: no huge computation. Ethereum's switch from PoW to PoS ('The Merge', September
2022) cut its energy use by about 99.9%.
• Ethereum validators stake 32 ETH.
• Slashing: if a validator cheats (e.g. signs two conflicting blocks) or stays offline, part or all of the stake is
destroyed (penalty). This gives honest behaviour a financial reason.
2.7 Comparison: PoW vs PoS [MUST STUDY]
Point Proof of Work Proof of Stake
Who creates blocks Miners (compute power) Validators (staked coins)
Resource used Electricity and hardware (ASICs) Locked capital (coins)
Energy use Very high Very low
Attack cost Need 51% of hash power Need 51% of staked coins (and risk slashing)
Reward Block reward + fees Staking rewards + fees
Speed Slower (Bitcoin ~10 min) Faster (Ethereum ~12 sec slots)
Centralization risk Big mining pools / hardware makers Rich stakers / staking pools
Examples Bitcoin, Litecoin Ethereum (now), Cardano, Solana*
*Solana combines PoS with Proof of History.
2.8 The Role of Forks in Consensus [IMPORTANT]
DEFINITION - Fork: A split in the blockchain, either by accident (two blocks found together) or by a
change of protocol rules.
Type What happens Example / note
Temporary fork
(accidental)
Two miners find a block at almost the same time; the
network follows the longest chain (most accumulated
work); the other block becomes an orphan / stale block
Resolved automatically by
consensus
Soft fork Rule change that is backward compatible; old nodes still
accept new blocks
SegWit (Bitcoin, 2017)

Type What happens Example / note
Hard fork Rule change that is not backward compatible; chain
permanently splits if some do not upgrade
Bitcoin Cash (2017), Ethereum
vs Ethereum Classic (2016)
Likely Exam Questions
1. Explain UTXO model with an example. Differentiate it from the account model. (4 marks)
2. Compare hot and cold wallets. What is a seed phrase? (4 marks)
3. What is Proof of Work? How does difficulty adjustment work? (4 marks)
4. Describe the life cycle of a Bitcoin transaction. (4 marks)
5. What is halving? Why is it done? (3 marks)
6. Explain Proof of Stake and slashing. Compare PoW with PoS. (4 marks)
7. Explain soft fork and hard fork. (3 marks)
8. Write Python code to find a nonce for a given difficulty. (Apply, 4 marks)

UNIT 3: Ethereum and Smart Contracts
Weightage: 30% | Hours: 12 | Priority: HIGHEST
EXAM TIP: This unit carries 30% of the marks and includes the Apply-level (code) questions. Practise
writing the Solidity programs by hand.
3.1 Ethereum Essentials
DEFINITION - Ethereum: A decentralized, open-source blockchain platform (proposed by Vitalik
Buterin, launched 2015) that can run smart contracts - programs stored and executed on the
blockchain. It is often called a 'world computer'. Its native cryptocurrency is Ether (ETH).
DEFINITION - Smart contract: A self-executing program stored on the blockchain that automatically
enforces rules when its conditions are met. Once deployed, its code cannot be changed and nobody can
stop it.
REAL-LIFE EXAMPLE: A vending machine: insert money + select item -> item drops. No shopkeeper
needed. A smart contract does the same with money and data: 'if payment received, then transfer
ownership'.
Two types of accounts: EOA (Externally Owned Account - controlled by a private key, like your wallet) and
Contract account (controlled by code, holds contract code and storage).
3.1.1 Ethereum Virtual Machine (EVM) and Gas Fees [MUST STUDY]
DEFINITION - EVM: The runtime environment inside every Ethereum node that executes smart
contract bytecode. It is sandboxed (isolated), deterministic (same input = same output on all nodes) and
Turing-complete.
Solidity code (.sol) --compile--> Bytecode + ABI --deploy--> Contract address on blockchain
|
User / DApp --transaction / call--> EVM executes it on every node
DEFINITION - Gas: The unit that measures computational work in Ethereum. Every operation (add,
store data, transfer) costs a fixed amount of gas. You pay for gas in ETH.
• Transaction fee = Gas used x Gas price. A simple ETH transfer uses a fixed 21,000 gas.
• Gas price is measured in Gwei: 1 ETH = 1,000,000,000 Gwei = 1018 Wei.
• Gas limit = the maximum gas you allow. If the work needs more, the transaction fails ('out of gas') and
the used gas is not refunded.
• After EIP-1559 (London upgrade): fee = base fee (set by network and burned) + priority tip (to the
validator).
• Why gas exists: stops infinite loops and spam, and pays validators for their work.
REAL-LIFE EXAMPLE: Gas is like petrol for a car: a longer or heavier journey (more complex contract)
needs more fuel. If you run out of fuel halfway, the trip fails but the fuel is gone.
3.1.2 Ether (ETH) vs Tokens (ERC-20 Basics) [MUST STUDY]
Point Ether (ETH) Token (e.g. ERC-20)
Nature Native currency of the Ethereum blockchain Created by a smart contract on top of
Ethereum

Point Ether (ETH) Token (e.g. ERC-20)
Purpose Pay gas fees, staking Represent anything: money, points, shares,
votes, assets
Creation Built into the protocol (issued as staking / block
rewards)
Anyone can deploy a token contract
Balance stored in Account state of Ethereum A mapping inside the token contract
Examples ETH USDT, USDC, UNI, LINK
DEFINITION - ERC-20: A standard interface (set of functions and events) that every fungible token on
Ethereum follows, so wallets and exchanges can handle all such tokens in the same way. (ERC =
Ethereum Request for Comments.)
ERC-20 function / event What it does
totalSupply() Total number of tokens in existence
balanceOf(address) Token balance of an address
transfer(to, amount) Send tokens from your account to another
approve(spender, amount) Allow another address (spender) to use up to amount of your tokens
allowance(owner, spender) How many tokens spender is still allowed to use
transferFrom(from, to, amount) Spender moves approved tokens on your behalf
Events: Transfer, Approval Logs emitted when tokens move / approval is set
Other standards: ERC-721 = NFTs (each token unique), ERC-1155 = multi-token (fungible + NFT in one
contract). Fungible = each unit is identical and interchangeable (like Rs 100 notes).
3.2.1 Solidity Syntax: Variables, Functions and Mappings [MUST STUDY]
DEFINITION - Solidity: A statically-typed, contract-oriented, high-level language (syntax similar to
JavaScript / C++) used to write smart contracts for the EVM. Files use the .sol extension.
Concept Details
Data types uint / uint256 (unsigned integer), int, bool, address (20-byte account address), string,
bytes, enum, struct, arrays
State variable Declared inside the contract, outside functions; stored permanently on the blockchain
(costs gas)
Local variable Declared inside a function; temporary
Function visibility public (anyone), external (only from outside), internal (this + child contracts), private (this
contract only)
view / pure view = only reads state (free when called directly); pure = neither reads nor writes state
payable Function can receive Ether
msg.sender / msg.value Address that called the function / Ether sent with the call
require(cond, 'msg') Checks a condition; if false, reverts the whole transaction with an error message
event / emit Writes a log to the blockchain that outside apps can listen to
modifier Reusable check added to functions (e.g. onlyOwner)
constructor Runs once at deployment; often sets the owner

DEFINITION - Mapping: A key-value data structure like a hash table / dictionary: mapping(KeyType =>
ValueType). Every key exists by default and returns the default value (0 / false) until set. It cannot be
iterated and has no length.
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
contract Basics {
uint public age = 20; // state variables
int public temp = -5;
bool public isActive = true;
string public name = "Ravi";
address public owner;
mapping(address => uint) public marks; // address -> marks
event MarksSet(address student, uint marks);
modifier onlyOwner() {
require(msg.sender == owner, "Not owner");
_; // run the function body here
}
constructor() { owner = msg.sender; } // deployer becomes owner
function setMarks(uint _m) public { // changes state -> costs gas
marks[msg.sender] = _m;
emit MarksSet(msg.sender, _m);
}
function getMarks(address a) public view returns (uint) { // read only
return marks[a];
}
function add(uint a, uint b) public pure returns (uint) { // no state used
return a + b;
}
function resetAge() public onlyOwner { age = 0; } // only owner can call
}
3.2.2 Your First 'Hello World' Smart Contract (Practical 7) [MUST STUDY]
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
contract HelloWorld {
string public message = "Hello, World!";
function setMessage(string memory newMessage) public {
message = newMessage;
}
function getMessage() public view returns (string memory) {
return message;
}
}
Line Meaning
// SPDX-License-Identifier: MIT License comment (compiler shows a warning if missing)
pragma solidity ^0.8.20; Compiler version rule: 0.8.20 or newer in the 0.8.x series
contract HelloWorld { ... } Defines the contract (like a class)
string public message State variable; public automatically creates a getter function
setMessage(...) public Changes state - needs a transaction and gas
getMessage() public view returns (...) Only reads - free when called from Remix / a wallet
memory Temporary data location for strings passed into functions

Another popular practical: Simple Bank (payable + mapping + require)
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
contract SimpleBank {
mapping(address => uint256) public balances;
function deposit() public payable { // send ETH with the call
balances[msg.sender] += msg.value;
}
function withdraw(uint256 amount) public {
require(balances[msg.sender] >= amount, "Insufficient balance");
balances[msg.sender] -= amount; // update state BEFORE sending
(bool ok, ) = payable(msg.sender).call{value: amount}("");
require(ok, "Transfer failed");
}
function contractBalance() public view returns (uint256) {
return address(this).balance;
}
}
3.2.3 Compiling and Deploying on a Testnet using Remix IDE [MUST STUDY]
DEFINITION - Remix IDE: A free browser-based IDE (remix.ethereum.org) to write, compile, deploy, and
test Solidity contracts without installing anything.
DEFINITION - Testnet: A copy of Ethereum for practice that uses free test ETH (no real value), e.g.
Sepolia. Test ETH is obtained from a faucet.
1. Open remix.ethereum.org; in 'File Explorer' create HelloWorld.sol and paste the code.
2. Go to the Solidity Compiler tab, choose a compiler version that matches the pragma (0.8.x), click
Compile (green tick = success).
3. Open the Deploy & Run Transactions tab and select an Environment: Remix VM (in-browser, instant,
free, for quick tests) or Injected Provider - MetaMask (real testnet such as Sepolia).
4. For a testnet: connect MetaMask, switch to Sepolia network, and get free test ETH from a faucet.
5. Choose the contract and click Deploy; confirm the MetaMask popup (gas fee paid in test ETH).
6. The contract appears under Deployed Contracts. Blue buttons = read-only (view) functions; orange
buttons = state-changing transactions (cost gas).
7. Test: call getMessage(), then setMessage('Hi'), then getMessage() again. Copy the contract address and
view it on Etherscan (Sepolia).
3.2.4 Introduction to MetaMask [MUST STUDY]
DEFINITION - MetaMask: A popular hot wallet available as a browser extension and mobile app. It
stores your Ethereum private keys, lets you hold ETH and tokens, connect to DApps, and sign
transactions.
• On setup it gives a Secret Recovery Phrase (12 words) - the seed phrase. Never share it.
• Supports many networks (Ethereum mainnet, Sepolia testnet, Polygon, etc.) - you can switch or add
networks.
• Acts as the bridge between your browser DApp / Remix and the blockchain: the DApp requests,
MetaMask asks you to confirm and pays gas.
• Safety: beware of fake websites and 'connect wallet' scams; always check the address and network
before confirming.

ERC-20 Token Contract (Practical 8) [MUST STUDY]
Deploy this in Remix, then use balanceOf, transfer, approve and transferFrom to test it. Constructor
argument example: 1000 (=1000 tokens).
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
contract MyToken {
string public name = "MyToken";
string public symbol = "MTK";
uint8 public decimals = 18;
uint256 public totalSupply;
mapping(address => uint256) public balanceOf;
mapping(address => mapping(address => uint256)) public allowance;
event Transfer(address indexed from, address indexed to, uint256 value);
event Approval(address indexed owner, address indexed spender, uint256 value);
constructor(uint256 initialSupply) {
totalSupply = initialSupply * 10 ** uint256(decimals);
balanceOf[msg.sender] = totalSupply; // all tokens to deployer
emit Transfer(address(0), msg.sender, totalSupply);
}
function transfer(address to, uint256 amount) public returns (bool) {
require(balanceOf[msg.sender] >= amount, "Not enough tokens");
balanceOf[msg.sender] -= amount;
balanceOf[to] += amount;
emit Transfer(msg.sender, to, amount);
return true;
}
function approve(address spender, uint256 amount) public returns (bool) {
allowance[msg.sender][spender] = amount;
emit Approval(msg.sender, spender, amount);
return true;
}
function transferFrom(address from, address to, uint256 amount) public returns (bool) {
require(balanceOf[from] >= amount, "Not enough tokens");
require(allowance[from][msg.sender] >= amount, "Not approved");
allowance[from][msg.sender] -= amount;
balanceOf[from] -= amount;
balanceOf[to] += amount;
emit Transfer(from, to, amount);
return true;
}
}
EXAM TIP: In real projects, use OpenZeppelin's audited ERC-20 (import
'@openzeppelin/contracts/token/ERC20/ERC20.sol') instead of writing your own.
Likely Exam Questions
1. What is EVM? Explain gas and how the transaction fee is calculated. (4 marks)
2. Differentiate between Ether and tokens. List the functions of ERC-20. (4 marks)
3. Explain variables, functions, and mappings in Solidity with an example. (4 marks)
4. Write a Solidity smart contract to store and retrieve a message (Hello World). (Apply, 4 marks)
5. Write a Solidity contract for a simple bank / counter / voting using mapping and require. (Apply, 4-7
marks)
6. Explain the steps to compile and deploy a contract on a testnet using Remix IDE and MetaMask. (4
marks)
7. What is MetaMask? Why is a seed phrase important? (3 marks)
8. Explain view, pure, and payable functions. (3 marks)

UNIT 4: Enterprise and Private Blockchains
Weightage: 20% | Hours: 7 | Priority: Very High
4.1.1 Public vs Private (Permissioned) Blockchains [MUST STUDY]
DEFINITION - Public blockchain: Open to everyone: anyone can join, read, write, and take part in
consensus (Bitcoin, Ethereum).
DEFINITION - Private / Permissioned blockchain: Only invited and identified participants can join
and do specific actions. Run by one organization (private) or a group of organizations (consortium).
Point Public (Permissionless) Private / Consortium (Permissioned)
Access Anyone Only approved members, identities are known
Consensus PoW / PoS (costly) Fast algorithms: Raft, PBFT, Kafka (cheap)
Speed (TPS) Low High
Privacy Transparent to all Confidential - data visible only to allowed parties
Governance Decentralized community Owner organization(s) / consortium
Cryptocurrency Usually needed for incentives Not needed
Examples Bitcoin, Ethereum Hyperledger Fabric, R3 Corda, Quorum
Best for Open finance, public trust Banking, supply chain, healthcare, government
4.1.2 Hyperledger Fabric Architecture: Peers, Orderers and Channels [MUST STUDY]
DEFINITION - Hyperledger Fabric: An open-source, modular, permissioned blockchain framework
hosted by the Linux Foundation for enterprise use. It has identity management, private channels, and
needs no cryptocurrency.
Component Role
Organization A company / member of the consortium; owns its own peers
Peer Node that holds a copy of the ledger and runs chaincode. Endorsing peers simulate and
sign transactions; committing peers validate and write blocks
Orderer (ordering service) Collects endorsed transactions, orders them into blocks and delivers to peers (does not
run chaincode). Uses Raft consensus
Channel A private sub-network between selected organizations with its own separate ledger; other
members cannot see it - gives privacy
Ledger Two parts: Blockchain (immutable log of blocks) + World state (current values of assets,
key-value database)
MSP and CA Membership Service Provider and Certificate Authority issue and check digital identities
/ certificates
Chaincode Smart contract of Fabric (business logic)
Transaction flow in Fabric (Execute - Order - Validate)
Client App --1.proposal--> Endorsing Peers (run chaincode, sign result)
| <--2.endorsements--
|--3.send endorsed tx--> ORDERER (orders txs, creates block)
|--4.deliver block--> All Peers on the channel
5.validate + commit to ledger

• Why this design: only chosen peers execute a transaction (better scalability and privacy) and ordering is
separated from execution.
4.1.3 Introduction to Chaincode (Smart Contracts in Hyperledger) [MUST STUDY]
DEFINITION - Chaincode: Program (written in Go, Node.js or Java) that defines assets and the
transaction logic on a Fabric channel. It is installed on peers and approved / committed on a channel; it
reads and writes the world state with GetState / PutState.
'use strict';
const { Contract } = require('fabric-contract-api');
class AssetContract extends Contract {
async createAsset(ctx, id, owner) {
const asset = { id, owner };
await ctx.stub.putState(id, Buffer.from(JSON.stringify(asset))); // write
}
async readAsset(ctx, id) {
const data = await ctx.stub.getState(id); // read
if (!data || data.length === 0) throw new Error(\`Asset \${id} not found\`);
return data.toString();
}
}
module.exports = AssetContract;
Point Solidity smart contract Fabric chaincode
Blockchain Ethereum (public) Hyperledger Fabric (permissioned)
Languages Solidity (Vyper) Go, Node.js, Java
Runs on EVM in every node Only endorsing peers, in Docker containers
Fees Gas in ETH No gas / no cryptocurrency needed
Identity Anonymous addresses Known identities (MSP)
4.2 Enterprise Use Cases [IMPORTANT]
4.2.1 Supply Chain Management - Tracking Provenance
Provenance = the recorded origin and journey of a product. Each step (farm -> factory -> transporter ->
store) adds a signed record to a shared ledger, so every party sees the same history.
• Benefits: prove authenticity (fight fake goods), quick recall of contaminated items, less paperwork and
disputes, real-time tracking.
• Example: tracing a mango box from farm to supermarket; luxury goods and medicine authenticity; large
food retailers use blockchain food-trace systems.
4.2.2 Blockchain in Healthcare - Secure Patient Records
• Patient history is scattered across hospitals; blockchain gives a single, tamper-proof, permissioned
record with patient-controlled access and audit trail.
• Only hashes / access pointers are stored on-chain; the actual big or private data (scans, reports)
stays off-chain in secure storage.
• Benefits: interoperability between hospitals, consent tracking, fraud prevention in insurance claims, drug
traceability.
• Challenges: privacy laws, scalability, and 'right to be forgotten' vs immutability.

4.2.3 Identity Management - Self-Sovereign Identity (SSI)
DEFINITION - Self-Sovereign Identity: A model where the user owns and controls their digital
identity in a personal wallet, and shares only the needed proofs, without relying on a central authority.
• Issuer (e.g. university) gives a verifiable credential (degree certificate) signed with its key.
• Holder (student) keeps it in a wallet and identified by a DID (Decentralized Identifier).
• Verifier (employer) checks the signature against the blockchain - no need to call the university.
• Selective disclosure: prove 'age > 18' without revealing your date of birth.
Likely Exam Questions
1. Differentiate between public and private blockchains. (4 marks)
2. Explain Hyperledger Fabric architecture: peers, orderers, and channels. (4-7 marks)
3. What is chaincode? How is it different from an Ethereum smart contract? (4 marks)
4. Explain the transaction flow in Hyperledger Fabric. (4 marks)
5. How does blockchain help in supply chain management? (3 marks)
6. Explain the use of blockchain in healthcare. (3 marks)
7. What is Self-Sovereign Identity? (3 marks)

UNIT 5: Security, Emerging Trends and Green Energy
Weightage: 15% | Hours: 8 | Priority: High
5.1.1 Common Smart Contract Vulnerabilities - Re-entrancy Attack [MUST STUDY]
DEFINITION - Re-entrancy attack: A vulnerability where a contract sends Ether to an external address
before updating its own state. The malicious receiving contract calls back (re-enters) the same function
again and again, draining funds before the balance is set to zero.
// VULNERABLE: sends money first, updates balance later
contract VulnerableBank {
mapping(address => uint256) public balances;
function deposit() public payable { balances[msg.sender] += msg.value; }
function withdraw() public {
uint256 amount = balances[msg.sender];
require(amount > 0, "No balance");
(bool ok, ) = msg.sender.call{value: amount}(""); // 1. interaction FIRST
require(ok, "Failed");
balances[msg.sender] = 0; // 2. update LAST - too late!
}
}
// ATTACKER: fallback function calls withdraw() again
contract Attacker {
VulnerableBank public bank;
constructor(address _bank) { bank = VulnerableBank(_bank); }
function attack() public payable {
bank.deposit{value: msg.value}();
bank.withdraw();
}
receive() external payable { // runs when Ether is received
if (address(bank).balance >= msg.value) { bank.withdraw(); } // re-enter!
}
}
Famous case: The DAO hack (2016) - about 3.6 million ETH (roughly 60 million USD then) was drained by
re-entrancy; the community reacted with a hard fork, creating Ethereum (ETH) and Ethereum Classic (ETC).
How to prevent it
• Checks - Effects - Interactions pattern: first check conditions (require), then update state (balance = 0),
and only at the end call external addresses.
• Use a ReentrancyGuard (OpenZeppelin, nonReentrant modifier) which blocks nested calls.
• Prefer safe patterns like 'pull payments' (users withdraw), and get contracts audited.
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol"; // OpenZeppelin v5 path
contract SafeBank is ReentrancyGuard {
mapping(address => uint256) public balances;
function deposit() public payable { balances[msg.sender] += msg.value; }
function withdraw() public nonReentrant {
uint256 amount = balances[msg.sender];
require(amount > 0, "No balance");
balances[msg.sender] = 0; // effect BEFORE interaction
(bool ok, ) = msg.sender.call{value: amount}("");
require(ok, "Failed");
}
}
Other common vulnerabilities: integer overflow / underflow (fixed by default in Solidity 0.8+), weak access
control (missing onlyOwner), front-running, unchecked external calls, and bad randomness.

5.1.2 51% Attacks and Sybil Attacks [MUST STUDY]
Point 51% Attack Sybil Attack
Definition One entity controls more than 50% of the mining
hash power (PoW) or stake (PoS)
One attacker creates many fake identities /
nodes to gain influence over the network
What attacker can
do
Double-spend own coins, block / censor
transactions, reorder recent blocks
Outvote honest nodes, isolate a victim node,
manipulate voting or reputation
What attacker
cannot do
Steal others' coins, change rules like the 21M
limit, forge signatures
-
Defence High cost of hardware / stake; large network; more
confirmations; slashing in PoS
PoW / PoS make identities costly; identity
checks (permissioned chains); reputation
systems
Example Small chains such as Ethereum Classic were
attacked; Bitcoin is too costly to attack
Fake nodes in a P2P network; fake accounts in
voting
5.2.1 Decentralized Finance (DeFi): Yield Farming and Liquidity Pools [IMPORTANT]
DEFINITION - DeFi: Financial services (lending, borrowing, trading, savings) built on blockchains using
smart contracts instead of banks, open to anyone with a wallet.
• Liquidity pool: a smart contract holding pairs of tokens (e.g. ETH + USDC) deposited by users called
liquidity providers (LPs). Traders swap against the pool using an Automated Market Maker (AMM)
formula (x * y = k) - no order book, no company. LPs earn a share of trading fees.
• Yield farming: moving / lending / staking crypto across DeFi protocols to earn rewards and interest.
• Risks: smart contract bugs, rug pulls (scam projects), impermanent loss (value change for LPs), high
volatility.
5.2.2 NFTs (Non-Fungible Tokens) and the Metaverse [IMPORTANT]
• NFT: a unique digital token (usually ERC-721) that proves ownership of a specific item (art, game item,
ticket, certificate). Non-fungible = one-of-a-kind, cannot be swapped 1:1 like a Rs 100 note.
• Metaverse: shared virtual worlds where users own land, avatars, and items as NFTs and trade with
crypto.
• Uses: digital art, gaming assets, event tickets, degree certificates, real-estate records.
5.2.3 DAOs (Decentralized Autonomous Organizations) [IMPORTANT]
DEFINITION - DAO: An organization whose rules are written as smart contracts and which is
governed by its token holders through voting, with funds kept in a shared on-chain treasury - no central
boss.
• Members propose ideas; token holders vote; if passed, the contract executes automatically.
• Risks: code bugs (The DAO hack), low participation, whales with many tokens controlling votes, unclear
legal status.
5.3 Blockchain in Green Energy [GOOD TO KNOW]
• Greenwashing: making false or exaggerated claims about being eco-friendly. Blockchain provides a
transparent, tamper-proof record of where energy came from, so claims can be verified.
• Tokenization of energy: turning each unit of renewable energy (e.g. 1 kWh of solar power) or a
Renewable Energy Certificate into a digital token. This enables peer-to-peer energy trading (a house
with rooftop solar sells extra power to neighbours) and prevents double-selling of green certificates.

5.3.2 The Oracle Problem: How Do We Trust the Data? [MUST STUDY]
DEFINITION - Oracle: A service that brings real-world (off-chain) data - such as prices, weather, or
energy meter readings - into a smart contract.
• Oracle problem: blockchains cannot access outside data by themselves, and smart contracts trust
whatever data an oracle provides. If the oracle is wrong or hacked, the contract executes wrongly
('garbage in, garbage out'), and a single centralized oracle breaks decentralization.
• Solutions: decentralized oracle networks (many independent sources, e.g. Chainlink), data
aggregation / median value, staking and penalties for wrong data, and cryptographically signed data.
5.3.3 Introduction to IoT Oracles [GOOD TO KNOW]
• IoT oracle: physical devices (smart meters, solar inverters, sensors) send measured data directly to the
blockchain as an oracle.
• Green-energy example: a smart meter measures 5 kWh produced by a solar panel -> signs the reading
-> a smart contract mints 5 energy tokens automatically.
• Challenges: sensors can be faulty or tampered with; fix with tamper-proof hardware, device identity keys,
and cross-checking multiple sensors.
Likely Exam Questions
1. What is a re-entrancy attack? Explain with code and prevention. (4-7 marks)
2. Explain 51% attack and Sybil attack. (4 marks)
3. Explain DeFi: liquidity pools and yield farming. (4 marks)
4. What are NFTs and DAOs? (3 marks)
5. What is the oracle problem? How can it be reduced? What are IoT oracles? (4 marks)
6. Case study: identify a security vulnerability and design a Green Energy token system. (Practical 10)

Last-Minute Revision Sheet
Read the night before
Key Numbers to Remember
Item Value
SHA-256 output 256 bits = 64 hex characters
Bitcoin block time / difficulty adjustment ~10 minutes / every 2016 blocks (~2 weeks)
Halving Every 210,000 blocks (~4 years); reward 3.125 BTC since
April 2024
Max Bitcoin supply 21 million
BFT condition n >= 3f + 1
Ethereum simple transfer gas 21,000 gas
Units 1 ETH = 10^9 Gwei = 10^18 Wei
Ethereum PoS The Merge, Sept 2022; validator stake 32 ETH
Confirmations usually treated as safe (Bitcoin) 6
Seed phrase length 12 or 24 words (BIP-39)
One-Line Definitions
Term One-line meaning
Hash Fixed-size fingerprint of data; one-way
Digital signature Hash signed with private key; verified with public key
Merkle root Single hash summarizing all transactions of a block
Nonce Number changed by miners to find a valid hash
UTXO Unspent output of a past transaction (like cash note)
Mempool Waiting area for unconfirmed transactions
Slashing Penalty that destroys a validator's stake for cheating
EVM Virtual machine that runs smart contract bytecode
Gas Fee unit measuring computation on Ethereum
ERC-20 Standard interface for fungible tokens
Chaincode Smart contract of Hyperledger Fabric
Channel Private sub-ledger in Fabric
Oracle Feeds off-chain data into a smart contract
DAO Organization run by smart contracts and token voting
Practical Outcomes Checklist (PrOs 1-10)
PrO What to be able to do Notes section
1 SHA-256 hashing and avalanche effect in Python Unit 1.2
2 Generate key pair; sign and verify a message Unit 1.3

PrO What to be able to do Notes section
3 Basic blockchain with linked blocks in Python Unit 1.5
4 Build a simplified Merkle tree Unit 1.6
5 Mining with nonce and difficulty Unit 2.3
6 Wallet keys from mnemonic seed phrase Unit 2.2
7 Write, compile, deploy Hello World on EVM (Remix) Unit 3.2
8 Deploy an ERC-20 token in Remix Unit 3 (ERC-20)
9 Case study: public vs private via Hyperledger Fabric Unit 4
10 Case study: vulnerability + Green Energy DAO / token Unit 5`,
  },
  {
    id: "gtu-java-sem4",
    title: "Java: OOP, Exceptions & Multithreading",
    subject: "Advanced Java Programming",
    code: "GTU 4341603",
    summary: "Overloading vs Overriding, Exception handling hierarchy (try-catch-finally), Interface vs Abstract class.",
    syllabusHint: "Unit 3 (Exception Handling): 4 Marks short question. Unit 2 (Inheritance & Polymorphism): 7 Marks distinction table.",
    notesContent: `GTU DIPLOMA IT - SEMESTER 4
SUBJECT: ADVANCED JAVA PROGRAMMING (4341603)
CHAPTER 2: INHERITANCE & POLYMORPHISM, CHAPTER 3: EXCEPTION HANDLING

1. METHOD OVERLOADING vs METHOD OVERRIDING
- Overloading: Same class, same name, different parameters. Compile-time polymorphism.
- Overriding: Subclass and superclass, exact same signature and return type. Runtime polymorphism.

2. EXCEPTION HANDLING IN JAVA
- try: Encloses code that might throw exceptions.
- catch: Handles the specific exception thrown.
- finally: Always executes for cleanup (e.g. closing resources).
- throw: Explicitly throws an exception object.
- throws: Declared in method signature to inform caller.`,
  },
];
