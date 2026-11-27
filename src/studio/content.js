// ============================================================================
//  HIDDEN STUDIO — all text for the password-protected mode.
//  Nothing in here is used by the public blue portfolio.
// ============================================================================

export const studioHome = {
  phrases: [
    'Python tricks and tips',
    'System design tips by me',
    'Instagram: @_prxam_',
  ],
  instagram: {
    label: '@_prxam_',
    url: 'https://www.instagram.com/_prxam_/',
  },
  astha: {
    name: 'ASTHA Provides',
    url: 'https://asthaprovides.in/',
    blurb: 'Website design for local businesses — built and running live.',
  },
};

// Programs shown in the Python tab. Add more entries in the same shape.
// `stdin` is fed to input() one line per call — that is why input() can stay
// available without giving the code any real way to read from the machine.
export const pythonPrograms = [
  {
    title: 'Second largest',
    code: String.raw`arr = [10, 20, 4, 9, 5]
second_largest = sorted(set(arr))[-2]
print(second_largest)
`,
  },
  {
    title: 'Anagram',
    code: String.raw`s1 = input("First string: ")
s2 = input("Second string: ")
print(sorted(s1) == sorted(s2))
`,
    stdin: 'listen\nsilent',
  },
  {
    title: 'Reverse string',
    code: String.raw`s = "hello"
print(s[::-1])
`,
  },
  {
    title: 'Palindrome',
    code: String.raw`s = "madam"
print("Palindrome" if s == s[::-1] else "Not Palindrome")
`,
  },
  {
    title: 'Duplicates',
    code: String.raw`my_list = [1, 2, 3, 4, 3, 2, 1]
duplicates = []
for x in my_list:
    if my_list.count(x) > 1 and x not in duplicates:
        duplicates.append(x)
print(duplicates)
`,
  },
  {
    title: 'Factorial',
    code: String.raw`f = 1
for i in range(1, 6):
    f *= i
print(f)
`,
  },
  {
    title: 'Char frequency',
    code: String.raw`s = "hello"
print({ch: s.count(ch) for ch in set(s)})
`,
  },
  {
    title: 'Prime check',
    code: String.raw`n = 17
print(
    "Prime" if n > 1 and all(n % i != 0 for i in range(2, n))
    else "Not Prime"
)
`,
  },
  {
    title: 'Fibonacci',
    code: String.raw`n = int(input("Enter number: "))
a, b = 0, 1
for i in range(n):
    print(a, end=" ")
    a, b = b, a + b
`,
    stdin: '10',
  },
  {
    title: 'Sum of digits',
    code: String.raw`n = input("Enter a number: ")
print(sum(map(int, n)))
`,
    stdin: '12345',
  },
  {
    title: 'Unique list',
    code: String.raw`my_list = [1, 2, 2, 3, 4, 9, 5]
unique_list = list(set(my_list))
print(unique_list)
`,
  },
  {
    title: 'Min & max',
    code: String.raw`numbers = [1, 2, 3, 4, 5]
print("Largest:", max(numbers))
print("Smallest:", min(numbers))
`,
  },
  {
    title: 'Input list',
    code: String.raw`numbers = list(map(
    int,
    input("Enter numbers separated by spaces: ").split()))
print(numbers)
`,
    stdin: '4 8 15 16 23 42',
  },
  {
    title: 'Second largest (no sort)',
    code: String.raw`arr = [10, 20, 5, 30, 15]
first = second = float('-inf')
for n in arr:
    if n > first:
        second = first
        first = n
    elif n > second and n != first:
        second = n
print(second)
`,
  },
  {
    title: 'Merge sorted',
    code: String.raw`a = [1, 3, 5]
b = [2, 4, 6]
print(sorted(a + b))
`,
  },
  {
    title: 'Find index',
    code: String.raw`a = [1, 3, 7, 9]
print(a.index(7) if 7 in a else -1)
`,
  },
  {
    title: 'Bubble sort',
    code: String.raw`arr = [5, 2, 8, 1, 3]
for i in range(len(arr)):
    for j in range(len(arr) - i - 1):
        if arr[j] > arr[j + 1]:
            arr[j], arr[j + 1] = arr[j + 1], arr[j]
print(arr)
`,
  },
  {
    title: 'Binary search',
    code: String.raw`arr = [1, 3, 7, 9]
target = 7
left = 0
right = len(arr) - 1
while left <= right:
    mid = (left + right) // 2
    if arr[mid] == target:
        print(mid)
        break
    elif arr[mid] < target:
        left = mid + 1
    else:
        right = mid - 1
else:
    print(-1)
`,
  },
];

const terminalChat = {
  title: 'Terminal AI chat — Python, Groq API, python-dotenv',
  folder: 'terminal-chat/',
  file: 'app.py',
  intro:
    'A terminal chat app in plain Python: you type, Groq answers, and the message history is sent back on every turn so the model remembers the conversation. No framework, no UI.',
  commands: String.raw`python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS / Linux
pip install groq python-dotenv`,
  structure: String.raw`├── app.py
├── requirements.txt
└── .env`,
  steps: [
    'Create an empty folder, open a terminal in it and make a virtual environment with the commands below — this keeps the two packages out of your system Python.',
    'Install the Groq SDK and python-dotenv, then create the three files shown in the folder structure.',
    'Get an API key from console.groq.com and put it in .env as GROQ_API_KEY. The key never goes inside app.py and .env never goes into git.',
    'Run python app.py, type a message, and press Ctrl+C or type exit to quit.',
  ],
  env: String.raw`GROQ_API_KEY=your_key_here`,
  requirements: String.raw`groq
python-dotenv`,
  code: String.raw`import os

from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))
MODEL = "openai/gpt-oss-120b"

messages = [
    {"role": "system", "content": "You are a helpful terminal assistant."}
]

print("Terminal chat ready. Type 'exit' to quit.\n")

while True:
    user_input = input("You: ").strip()
    if not user_input:
        continue
    if user_input.lower() in {"exit", "quit"}:
        break

    messages.append({"role": "user", "content": user_input})

    response = client.chat.completions.create(
        model=MODEL,
        messages=messages,
    )
    reply = response.choices[0].message.content

    messages.append({"role": "assistant", "content": reply})
    print("\nAI: " + reply + "\n")`,
  note:
    'Keep .env out of git (add it to .gitignore). Swap MODEL for any chat model your Groq key can access — if a model returns 404, list the key\'s models in the Groq console and pick one from there.',
};

const documentChat = {
  title: 'PDF / PPT AI chat system — Python, Groq API, pypdf, python-pptx',
  folder: 'doc-chat/',
  file: 'app.py',
  intro:
    'Load one or several PDF/PPTX files in the terminal, then ask questions about them. Each turn pulls the most relevant excerpts from all loaded files and sends only those to Groq, so the model answers from your documents instead of guessing.',
  steps: [
    'Make a virtual environment and install the four packages — Groq, python-dotenv, pypdf (reads PDFs) and python-pptx (reads .pptx slides).',
    'Get an API key from console.groq.com and put it in .env as GROQ_API_KEY. Never paste the key into app.py, and keep .env out of git.',
    'Run python app.py, then type the path of each PDF/PPTX file — one per line, quotes optional. Press Enter on an empty line when done.',
    'Ask questions. For a question across multiple files, name the files in the question ("compare a.pdf and b.pptx") and mention them in the answer.',
    'Type exit or press Ctrl+C to quit.',
  ],
  structure: String.raw`├── app.py
├── requirements.txt
└── .env`,
  commands: String.raw`python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS / Linux
pip install groq python-dotenv pypdf python-pptx`,
  env: String.raw`GROQ_API_KEY=your_key_here`,
  requirements: String.raw`groq
python-dotenv
pypdf
python-pptx`,
  code: String.raw`import os
import re

from dotenv import load_dotenv
from groq import Groq
from pptx import Presentation
from pypdf import PdfReader

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))
MODEL = "openai/gpt-oss-120b"


def read_pdf(path):
    return "\n".join(page.extract_text() or "" for page in PdfReader(path).pages)


def read_pptx(path):
    lines = []
    for slide in Presentation(path).slides:
        for shape in slide.shapes:
            if shape.has_text_frame:
                lines.append(shape.text_frame.text)
    return "\n".join(lines)


def load_docs(paths):
    docs = {}
    for path in paths:
        ext = os.path.splitext(path)[1].lower()
        if ext == ".pdf":
            docs[path] = read_pdf(path)
        elif ext == ".pptx":
            docs[path] = read_pptx(path)
        else:
            print("Skipped (only .pdf and .pptx):", path)
    return docs


def chunks(text, words_per_chunk=120):
    words = text.split()
    return [" ".join(words[i:i + words_per_chunk])
            for i in range(0, len(words), words_per_chunk)]


def best_excerpts(docs, question, k=4):
    terms = {w for w in re.findall(r"[a-z0-9]+", question.lower()) if len(w) > 2}
    scored = []
    for name, text in docs.items():
        for chunk in chunks(text):
            score = sum(chunk.lower().count(term) for term in terms)
            scored.append((score, name, chunk))
    scored.sort(key=lambda item: item[0], reverse=True)
    return [item for item in scored[:k] if item[0] > 0]


print("Enter .pdf/.pptx paths, one per line. Blank line to start.")
paths = []
while True:
    path = input("File: ").strip().strip('"')
    if not path:
        break
    paths.append(path)

docs = load_docs(paths)
if not docs:
    raise SystemExit("No readable documents.")

for name, text in docs.items():
    print(f"  {name}: {len(text.split())} words")

print("\nAsk questions about the uploaded documents. Type 'exit' to quit.\n")

messages = [
    {
        "role": "system",
        "content": (
            "Answer using only the excerpts supplied in the user's message. "
            "If the answer is not there, say so plainly and explain which part "
            "of the question the documents do not cover. Name the file each "
            "fact came from. Loaded files: " + ", ".join(docs)
        ),
    }
]

while True:
    question = input("You: ").strip()
    if not question:
        continue
    if question.lower() in {"exit", "quit"}:
        break

    picks = best_excerpts(docs, question)
    excerpts = "\n\n".join(f"[{name}]\n{chunk}" for _, name, chunk in picks)
    if not excerpts:
        excerpts = "(no matching text found in the documents)"

    messages.append(
        {"role": "user", "content": f"Excerpts:\n{excerpts}\n\nQuestion: {question}"}
    )
    response = client.chat.completions.create(model=MODEL, messages=messages)
    reply = response.choices[0].message.content

    messages.append({"role": "assistant", "content": reply})
    print("\nAI: " + reply + "\n")`,
  note:
    'python-pptx reads .pptx only — re-save old .ppt files as .pptx first. Retrieval here is keyword scoring, not embeddings: free and offline, but if answers miss content in a very long PDF, lower words_per_chunk or raise k. The conversation history keeps every excerpt sent so far, so very long sessions hit the model token limit — restart for a fresh session.',
};

const voiceChat = {
  title: 'Voice-to-voice AI chat system — Python, Groq API, SpeechRecognition, pyttsx3',
  folder: 'voice-chat/',
  file: 'app.py',
  intro:
    'Speak into the microphone, see your words in the terminal, get the AI answer both printed and spoken back. Speech-to-text runs through SpeechRecognition, the answer comes from Groq, and pyttsx3 speaks it locally — no browser, no frontend.',
  steps: [
    'Make a virtual environment and install the packages. SpeechRecognition uses your microphone through PyAudio; pyttsx3 speaks with the OS voice engine, so it works offline.',
    'Get an API key from console.groq.com and put it in .env as GROQ_API_KEY. Keep .env out of git.',
    'Run python app.py — it listens for a few seconds, prints what it heard, sends it to Groq and speaks the reply.',
    'Keep talking for a continuous conversation; the message history is sent on every turn so the assistant remembers it.',
    'Say "exit" or "quit" to stop, or press Ctrl+C.',
  ],
  structure: String.raw`├── app.py
├── requirements.txt
└── .env`,
  commands: String.raw`python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS / Linux
pip install groq python-dotenv SpeechRecognition pyaudio pyttsx3`,
  env: String.raw`GROQ_API_KEY=your_key_here`,
  requirements: String.raw`groq
python-dotenv
SpeechRecognition
pyaudio
pyttsx3`,
  code: String.raw`import os

import pyttsx3
import speech_recognition as sr
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))
MODEL = "openai/gpt-oss-120b"

recognizer = sr.Recognizer()
speaker = pyttsx3.init()


def listen():
    with sr.Microphone() as source:
        recognizer.adjust_for_ambient_noise(source, duration=0.5)
        print("Listening… speak now.")
        audio = recognizer.listen(source)
    try:
        text = recognizer.recognize_google(audio)
        print("You:", text)
        return text
    except sr.UnknownValueError:
        print("(could not understand the audio)")
    except sr.RequestError as error:
        print("(speech service unavailable:", error, ")")
    return None


def speak(text):
    speaker.say(text)
    speaker.runAndWait()


messages = [
    {
        "role": "system",
        "content": "You are a helpful voice assistant. Keep answers short and easy to speak.",
    }
]

print("Voice chat ready. Say 'exit' to quit.\n")

while True:
    question = listen()
    if not question:
        continue
    if question.lower().strip(" .!?") in {"exit", "quit"}:
        break

    messages.append({"role": "user", "content": question})
    response = client.chat.completions.create(model=MODEL, messages=messages)
    reply = response.choices[0].message.content

    messages.append({"role": "assistant", "content": reply})
    print("AI:", reply)
    speak(reply)

speak("Goodbye.")`,
  note:
    "recognize_google sends the audio clip to Google's free endpoint, so it needs internet; for fully offline speech-to-text swap in vosk. If pyaudio fails to install on Windows, run pip install pipwin then pipwin install pyaudio. pyttsx3 uses the built-in OS voice — install a better one in Windows speech settings if it sounds robotic.",
};

const dsaPack = {
  title: 'DSA interview pack — 12 patterns in pure Python',
  folder: 'dsa-pack/',
  file: 'patterns.py',
  intro:
    'Twelve patterns that show up in interviews and assessments where no assistant and no libraries are allowed: two pointers, hashmap, sliding window, binary search, stack, monotonic stack, BFS, DFS, heap, backtracking, linked list and intervals. Each function is short enough to retype from memory, and the asserts at the bottom check every one.',
  steps: [
    'No installation: patterns.py imports only the standard library, so it runs on any machine with Python 3.10 or newer — no venv, no packages.',
    'Run python patterns.py. The asserts at the bottom test every pattern; the run ends with All checks passed only if all of them are right.',
    'Retype practice: open a blank drills.py, pick one function and write it from memory, then copy its assert lines across and run again.',
    'What interviews want: name the pattern and its complexity before typing — the O(...) comment above each function is that sentence.',
  ],
  structure: String.raw`├── patterns.py
└── drills.py        (blank file you practise in)`,
  commands: String.raw`python patterns.py
# practice: open a blank drills.py, retype one function, run its assert`,
  env: String.raw`# no .env — nothing secret in this project`,
  requirements: String.raw`# nothing to install — standard library only`,
  code: String.raw`import heapq


def two_sum_sorted(nums, target):
    # sorted input, two pointers, O(n) time, O(1) space
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return (left, right)
        if total < target:
            left += 1
        else:
            right -= 1
    return None


def two_sum(nums, target):
    # hashmap of value -> index, O(n) time, O(n) space
    seen = {}
    for index, value in enumerate(nums):
        if target - value in seen:
            return (seen[target - value], index)
        seen[value] = index
    return None


def max_window_sum(nums, k):
    # fixed-size sliding window, O(n) time
    window = sum(nums[:k])
    best = window
    for i in range(k, len(nums)):
        window += nums[i] - nums[i - k]
        best = max(best, window)
    return best


def longest_unique(text):
    # variable sliding window, O(n) time
    last_seen = {}
    start = 0
    best = 0
    for i, char in enumerate(text):
        if char in last_seen and last_seen[char] >= start:
            start = last_seen[char] + 1
        last_seen[char] = i
        best = max(best, i - start + 1)
    return best


def binary_search(nums, target):
    # sorted input, O(log n) time
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1


def balanced(text):
    # stack, O(n) time
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for char in text:
        if char in "([{":
            stack.append(char)
        elif char in pairs:
            if not stack or stack.pop() != pairs[char]:
                return False
    return not stack


def next_greater(nums):
    # monotonic stack, O(n) time
    result = [-1] * len(nums)
    stack = []
    for i, value in enumerate(nums):
        while stack and nums[stack[-1]] < value:
            result[stack.pop()] = value
        stack.append(i)
    return result


def count_islands(grid):
    # DFS flood fill, O(rows * cols)
    rows, cols = len(grid), len(grid[0])

    def sink(r, c):
        if 0 <= r < rows and 0 <= c < cols and grid[r][c] == "1":
            grid[r][c] = "0"
            sink(r + 1, c)
            sink(r - 1, c)
            sink(r, c + 1)
            sink(r, c - 1)

    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                islands += 1
                sink(r, c)
    return islands


def shortest_path(grid, start, goal):
    # BFS on a 0-open / 1-wall grid, O(rows * cols)
    from collections import deque

    rows, cols = len(grid), len(grid[0])
    queue = deque([(start, 0)])
    seen = {start}
    while queue:
        (r, c), distance = queue.popleft()
        if (r, c) == goal:
            return distance
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0 and (nr, nc) not in seen:
                seen.add((nr, nc))
                queue.append(((nr, nc), distance + 1))
    return -1


def top_k_frequent(nums, k):
    # heap, O(n log k)
    counts = {}
    for value in nums:
        counts[value] = counts.get(value, 0) + 1
    return [value for value, _ in heapq.nlargest(k, counts.items(), key=lambda item: item[1])]


def subsets(nums):
    # backtracking, O(2^n)
    result = []
    path = []

    def walk(index):
        if index == len(nums):
            result.append(path[:])
            return
        walk(index + 1)
        path.append(nums[index])
        walk(index + 1)
        path.pop()

    walk(0)
    return result


class Node:
    def __init__(self, value):
        self.value = value
        self.next = None


def reverse_list(head):
    # O(n) time, O(1) space
    previous = None
    while head:
        head.next, previous, head = previous, head, head.next
    return previous


def has_cycle(head):
    # fast / slow pointers, O(n) time
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False


def merge_intervals(intervals):
    # sort + sweep, O(n log n)
    merged = []
    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged


if __name__ == "__main__":
    assert two_sum_sorted([2, 4, 7, 11], 9) == (0, 2)
    assert two_sum([3, 2, 4], 6) == (1, 2)
    assert max_window_sum([1, 5, 2, 8, 3], 2) == 11
    assert longest_unique("abcabcbb") == 3
    assert binary_search([1, 3, 5, 7], 5) == 2
    assert binary_search([1, 3, 5, 7], 9) == -1
    assert balanced("([]{})") and not balanced("([)]")
    assert next_greater([2, 1, 5, 3]) == [5, 5, -1, -1]
    assert count_islands([["1", "1", "0"], ["0", "1", "0"], ["0", "0", "1"]]) == 2
    assert shortest_path([[0, 0, 0], [1, 1, 0], [0, 0, 0]], (0, 0), (2, 2)) == 4
    assert top_k_frequent([1, 1, 2, 2, 3], 2) == [1, 2]
    assert len(subsets([1, 2, 3])) == 8
    head = Node(1)
    head.next = Node(2)
    head.next.next = Node(3)
    reversed_head = reverse_list(head)
    assert [reversed_head.value, reversed_head.next.value, reversed_head.next.next.value] == [3, 2, 1]
    loop = Node(1)
    loop.next = Node(2)
    loop.next.next = loop
    assert has_cycle(loop)
    assert merge_intervals([[1, 3], [2, 6], [8, 10]]) == [[1, 6], [8, 10]]
    print("All checks passed.")`,
  note:
    'The file is its own test: every pattern has asserts at the bottom, so a silent run that ends with All checks passed means all twelve are correct. Practice is the point — close the file, open a blank page and retype one pattern at a time. In an interview, say the complexity out loud before you code; the one-line comment above each function is exactly that.',
};

const sqlDrills = {
  title: 'SQL interview drills — 13 queries on SQLite, joins to windows',
  folder: 'sql-drills/',
  file: 'drills.py',
  intro:
    'A small payroll database built in memory with 13 interview queries: inner and left joins, GROUP BY with HAVING, ROW_NUMBER, RANK, LAG, running totals, top-N per group, a CTE and an anti-join. Every query is checked against its expected rows, so you can rewrite one, rerun, and see instantly whether your version is right. No AI, no server, no packages.',
  steps: [
    'No installation: sqlite3 ships inside Python, so drills.py runs offline with no venv and no packages.',
    'Run python drills.py: it creates the sample payroll database in memory and checks all 13 queries, printing expected vs actual for any failure.',
    'Rewrite a query from memory, then rerun. A passing line means your version returns exactly the expected rows.',
    'Interview order worth rehearsing: joins, GROUP BY with HAVING, window functions, CTEs, and anti-joins.',
  ],
  structure: String.raw`└── drills.py`,
  commands: String.raw`python drills.py`,
  env: String.raw`# no .env — nothing secret in this project`,
  requirements: String.raw`# nothing to install — sqlite3 ships with Python`,
  code: String.raw`import sqlite3

SCHEMA = """
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE employees (
    id INTEGER PRIMARY KEY,
    name TEXT,
    dept_id INTEGER REFERENCES departments(id),
    salary INTEGER,
    hired_at TEXT
);
INSERT INTO departments VALUES
    (1, 'Engineering'),
    (2, 'Sales'),
    (3, 'Support'),
    (4, 'HR');
INSERT INTO employees VALUES
    (1, 'Asha',  1, 90000, '2023-04-10'),
    (2, 'Ravi',  1, 75000, '2021-08-02'),
    (3, 'Meera', 1, 75000, '2024-01-15'),
    (4, 'Kabir', 2, 60000, '2022-11-20'),
    (5, 'Sana',  2, 65000, '2024-06-01'),
    (6, 'Dev',   3, 45000, '2020-03-05'),
    (7, 'Ira',   3, 50000, '2023-09-12');
"""

QUERIES = [
    (
        "inner join: employee with department",
        """
        SELECT e.name, d.name
        FROM employees e
        JOIN departments d ON d.id = e.dept_id
        ORDER BY e.name
        """,
        [
            ("Asha", "Engineering"),
            ("Dev", "Support"),
            ("Ira", "Support"),
            ("Kabir", "Sales"),
            ("Meera", "Engineering"),
            ("Ravi", "Engineering"),
            ("Sana", "Sales"),
        ],
    ),
    (
        "left join: headcount per department, empty ones included",
        """
        SELECT d.name, COUNT(e.id)
        FROM departments d
        LEFT JOIN employees e ON e.dept_id = d.id
        GROUP BY d.id
        ORDER BY d.name
        """,
        [("Engineering", 3), ("HR", 0), ("Sales", 2), ("Support", 2)],
    ),
    (
        "group by: average salary per department",
        """
        SELECT d.name, AVG(e.salary)
        FROM departments d
        JOIN employees e ON e.dept_id = d.id
        GROUP BY d.id
        ORDER BY AVG(e.salary) DESC
        """,
        [("Engineering", 80000.0), ("Sales", 62500.0), ("Support", 47500.0)],
    ),
    (
        "having: departments averaging above 60000",
        """
        SELECT d.name, AVG(e.salary)
        FROM departments d
        JOIN employees e ON e.dept_id = d.id
        GROUP BY d.id
        HAVING AVG(e.salary) > 60000
        ORDER BY AVG(e.salary) DESC
        """,
        [("Engineering", 80000.0), ("Sales", 62500.0)],
    ),
    (
        "row_number: highest paid per department",
        """
        SELECT name, dept_id, salary
        FROM (
            SELECT name, dept_id, salary,
                   ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn
            FROM employees
        )
        WHERE rn = 1
        ORDER BY dept_id
        """,
        [("Asha", 1, 90000), ("Sana", 2, 65000), ("Ira", 3, 50000)],
    ),
    (
        "rank: salary rank inside one department, ties share the rank",
        """
        SELECT name, salary, RANK() OVER (ORDER BY salary DESC) AS r
        FROM employees
        WHERE dept_id = 1
        ORDER BY r, name
        """,
        [("Asha", 90000, 1), ("Meera", 75000, 2), ("Ravi", 75000, 2)],
    ),
    (
        "running total: cumulative payroll by hire date",
        """
        SELECT name, hired_at,
               SUM(salary) OVER (ORDER BY hired_at ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
        FROM employees
        ORDER BY hired_at
        """,
        [
            ("Dev", "2020-03-05", 45000),
            ("Ravi", "2021-08-02", 120000),
            ("Kabir", "2022-11-20", 180000),
            ("Asha", "2023-04-10", 270000),
            ("Ira", "2023-09-12", 320000),
            ("Meera", "2024-01-15", 395000),
            ("Sana", "2024-06-01", 460000),
        ],
    ),
    (
        "lag: previous hire's salary",
        """
        SELECT name, salary, LAG(salary) OVER (ORDER BY hired_at)
        FROM employees
        ORDER BY hired_at
        """,
        [
            ("Dev", 45000, None),
            ("Ravi", 75000, 45000),
            ("Kabir", 60000, 75000),
            ("Asha", 90000, 60000),
            ("Ira", 50000, 90000),
            ("Meera", 75000, 50000),
            ("Sana", 65000, 75000),
        ],
    ),
    (
        "date filter: everyone hired in 2023",
        """
        SELECT name
        FROM employees
        WHERE hired_at >= '2023-01-01' AND hired_at < '2024-01-01'
        ORDER BY hired_at
        """,
        [("Asha",), ("Ira",)],
    ),
    (
        "top-N per group: two best paid people in each department",
        """
        SELECT dept_id, name, salary
        FROM (
            SELECT dept_id, name, salary,
                   ROW_NUMBER() OVER (
                       PARTITION BY dept_id ORDER BY salary DESC, name
                   ) AS rn
            FROM employees
        )
        WHERE rn <= 2
        ORDER BY dept_id, salary DESC, name
        """,
        [
            (1, "Asha", 90000),
            (1, "Meera", 75000),
            (2, "Sana", 65000),
            (2, "Kabir", 60000),
            (3, "Ira", 50000),
            (3, "Dev", 45000),
        ],
    ),
    (
        "CTE: who earns more than their own department average",
        """
        WITH dept_avg AS (
            SELECT dept_id, AVG(salary) AS avg_salary
            FROM employees
            GROUP BY dept_id
        )
        SELECT e.name, e.salary
        FROM employees e
        JOIN dept_avg a ON a.dept_id = e.dept_id
        WHERE e.salary > a.avg_salary
        ORDER BY e.name
        """,
        [("Asha", 90000), ("Ira", 50000), ("Sana", 65000)],
    ),
    (
        "anti-join: departments with nobody in them",
        """
        SELECT d.name
        FROM departments d
        LEFT JOIN employees e ON e.dept_id = d.id
        WHERE e.id IS NULL
        """,
        [("HR",)],
    ),
    (
        "group by: hires per year",
        """
        SELECT strftime('%Y', hired_at) AS year, COUNT(*)
        FROM employees
        GROUP BY year
        ORDER BY year
        """,
        [("2020", 1), ("2021", 1), ("2022", 1), ("2023", 2), ("2024", 2)],
    ),
]


def main():
    connection = sqlite3.connect(":memory:")
    connection.executescript(SCHEMA)

    failures = 0
    for label, sql, expected in QUERIES:
        rows = connection.execute(sql).fetchall()
        if rows == expected:
            print("ok   ", label)
        else:
            failures += 1
            print("FAIL ", label)
            print("   expected:", expected)
            print("   got:     ", rows)

    if failures:
        raise SystemExit(f"{failures} query(s) need another look.")
    print("All checks passed.")


if __name__ == "__main__":
    main()`,
  note:
    'Window functions need SQLite 3.25 or newer; the sqlite3 module in Python 3.10 ships newer, so nothing to install. If you change the sample data, change the expected rows with it — the file passes only when both sides match. Rerunning after you rewrite a query from memory is the whole drill.',
};

const httpServer = {
  title: 'HTTP server from raw sockets — no framework, no AI',
  folder: 'http-server/',
  file: 'server.py',
  intro:
    'A working HTTP/1.1 server written directly on TCP sockets: one accept loop, one route dict, a status line and Content-Length. It fires four requests at itself before it ever serves a real page, so the format is proven before you present it.',
  steps: [
    'No packages: sockets, threading and the test client all come from the standard library, so this runs on any interview machine with Python 3.10 or newer.',
    'Run python server.py. It starts on a random port, checks 200, 200, 404 and 405 against itself, and prints All checks passed.',
    'python server.py --serve puts it on port 8080 for a browser check. Say the order aloud: request line, headers, blank line, body.',
    'Interview answer: route table plus one thread per connection plus Connection: close. That sentence is the design; the code is the proof.',
  ],
  structure: String.raw`├── server.py
└── drills.py        (blank file you rewrite it in)`,
  commands: String.raw`python server.py
python server.py --serve     # then open http://127.0.0.1:8080`,
  env: String.raw`# no .env — nothing secret in this project`,
  requirements: String.raw`# nothing to install — standard library only`,
  code: String.raw`import socket
import sys
import threading


def respond(method, path):
    if method != "GET":
        return 405, "Method Not Allowed"
    routes = {
        "/": "hello from a hand-written server",
        "/health": "ok",
    }
    body = routes.get(path)
    if body is None:
        return 404, "not found"
    return 200, body


def handle(connection):
    with connection:
        data = b""
        while b"\r\n\r\n" not in data:
            block = connection.recv(4096)
            if not block:
                return
            data += block
        parts = data.split(b"\r\n", 1)[0].decode("latin-1").split(" ")
        if len(parts) != 3:
            status, body = 400, "bad request"
        else:
            status, body = respond(parts[0], parts[1].split("?")[0])
        payload = body.encode("utf-8")
        head = (
            f"HTTP/1.1 {status}\r\n"
            "Content-Type: text/plain; charset=utf-8\r\n"
            f"Content-Length: {len(payload)}\r\n"
            "Connection: close\r\n\r\n"
        )
        connection.sendall(head.encode("latin-1") + payload)


def start(port=0):
    server = socket.create_server(("127.0.0.1", port))

    def accept_loop():
        with server:
            while True:
                connection, _ = server.accept()
                threading.Thread(target=handle, args=(connection,), daemon=True).start()

    threading.Thread(target=accept_loop, daemon=True).start()
    return server.getsockname()[1]


def request(port, raw):
    with socket.create_connection(("127.0.0.1", port)) as client:
        client.sendall(raw.encode("latin-1"))
        reply = b""
        while True:
            block = client.recv(4096)
            if not block:
                break
            reply += block
        return reply.decode("latin-1")


if __name__ == "__main__":
    if "--serve" in sys.argv:
        port = start(8080)
        print(f"listening on http://127.0.0.1:{port}")
        threading.Event().wait()
    else:
        port = start()
        assert request(port, "GET /health HTTP/1.1\r\nHost: local\r\n\r\n").startswith("HTTP/1.1 200")
        assert "hand-written" in request(port, "GET / HTTP/1.1\r\n\r\n")
        assert request(port, "GET /missing HTTP/1.1\r\n\r\n").startswith("HTTP/1.1 404")
        assert request(port, "DELETE / HTTP/1.1\r\n\r\n").startswith("HTTP/1.1 405")
        print("All checks passed.")`,
  note:
    'Limits to say before they ask: one request per connection (no keep-alive), no chunked bodies, and only GET routes past the method check. Those are the next interview questions, and you already know them because the code says so.',
};

const kvStore = {
  title: 'Crash-safe key-value store — append-only log + replay',
  folder: 'kv-store/',
  file: 'kv.py',
  intro:
    'A tiny durable store: every write is one JSON line appended to a log and fsynced before it is acknowledged; startup replays the log back into memory. A torn last line from a crash is skipped instead of killing the process.',
  steps: [
    'No packages, no server: one class and one text file. This is the design behind Redis AOF and every simple embedded store.',
    'Run python kv.py. It writes, deletes, simulates a torn write, reopens the file, compacts, and checks every value on the way.',
    'Interview answer: memory is the fast copy, the log is the truth, replay is recovery, compaction keeps the log small.',
    'Practice: cover the asserts, close the file, and write them again from the design instead of the code.',
  ],
  structure: String.raw`├── kv.py
└── store.log        (created on first write)`,
  commands: String.raw`python kv.py`,
  env: String.raw`# no .env — nothing secret in this project`,
  requirements: String.raw`# nothing to install — standard library only`,
  code: String.raw`import json
import os
import tempfile


class Store:
    def __init__(self, path):
        self.path = path
        self.data = {}
        self._replay()

    def _replay(self):
        try:
            with open(self.path, encoding="utf-8") as log:
                lines = log.read().splitlines()
        except FileNotFoundError:
            return
        for line in lines:
            try:
                record = json.loads(line)
            except json.JSONDecodeError:
                continue  # the last write was torn mid-line, ignore it
            if record["op"] == "set":
                self.data[record["key"]] = record["value"]
            else:
                self.data.pop(record["key"], None)

    def _append(self, record):
        with open(self.path, "a", encoding="utf-8") as log:
            log.write(json.dumps(record) + "\n")
            log.flush()
            os.fsync(log.fileno())  # durable before we report success

    def get(self, key):
        return self.data.get(key)

    def set(self, key, value):
        self._append({"op": "set", "key": key, "value": value})
        self.data[key] = value

    def delete(self, key):
        self._append({"op": "del", "key": key})
        self.data.pop(key, None)

    def compact(self):
        snapshot = self.path + ".tmp"
        with open(snapshot, "w", encoding="utf-8") as out:
            for key, value in self.data.items():
                out.write(json.dumps({"op": "set", "key": key, "value": value}) + "\n")
        os.replace(snapshot, self.path)  # atomic swap, the old log is gone in one step


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder:
        path = os.path.join(folder, "store.log")
        store = Store(path)
        store.set("a", 1)
        store.set("b", 2)
        store.delete("a")
        assert store.get("a") is None and store.get("b") == 2

        with open(path, "a", encoding="utf-8") as log:
            log.write('{"op": "set", "key": "c", "va')  # simulated crash

        reopened = Store(path)
        assert reopened.data == {"b": 2}
        reopened.set("c", 3)
        reopened.compact()
        assert Store(path).data == {"b": 2, "c": 3}
        print("All checks passed.")`,
  note:
    'fsync per write is the safe choice and the slow one; batching writes before one fsync is the optimisation to mention when they ask about throughput. os.replace makes compaction crash-safe because the swap is a single atomic step.',
};

const limits = {
  title: 'LRU cache + token-bucket limiter — the two backend classics',
  folder: 'limits/',
  file: 'limits.py',
  intro:
    'Two building blocks that appear in almost every backend interview: an O(1) LRU cache on OrderedDict, and a token bucket that allows bursts but caps the average rate. Both take a clock you can fake, which is what makes them testable.',
  steps: [
    'Standard library only. OrderedDict is the whole trick: no heap and no per-key timestamps.',
    'Run python limits.py. The cache evicts the right key, and the bucket allows a burst of 2, refuses the third call, then refills one token per half second at 2/s.',
    'Interview answer: LRU is a hash map plus recency order, O(1) get and put; the bucket is tokens plus refill rate, O(1) check, no background timer.',
    'Practice: rewrite allow() from memory. The fake clock lambda is the only test line you need to keep.',
  ],
  structure: String.raw`└── limits.py`,
  commands: String.raw`python limits.py`,
  env: String.raw`# no .env — nothing secret in this project`,
  requirements: String.raw`# nothing to install — standard library only`,
  code: String.raw`from collections import OrderedDict


class LRU:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = OrderedDict()

    def get(self, key):
        if key not in self.items:
            return None
        self.items.move_to_end(key)
        return self.items[key]

    def put(self, key, value):
        self.items[key] = value
        self.items.move_to_end(key)
        if len(self.items) > self.capacity:
            self.items.popitem(last=False)  # the oldest key leaves


class TokenBucket:
    def __init__(self, rate, burst, clock):
        self.rate = rate
        self.capacity = burst
        self.clock = clock
        self.tokens = float(burst)
        self.updated = clock()

    def allow(self):
        now = self.clock()
        self.tokens = min(self.capacity, self.tokens + (now - self.updated) * self.rate)
        self.updated = now
        if self.tokens < 1:
            return False
        self.tokens -= 1
        return True


if __name__ == "__main__":
    cache = LRU(2)
    cache.put("a", 1)
    cache.put("b", 2)
    assert cache.get("a") == 1
    cache.put("c", 3)  # b was the least recently used
    assert cache.get("b") is None and cache.get("a") == 1 and cache.get("c") == 3

    now = [0.0]
    bucket = TokenBucket(rate=2, burst=2, clock=lambda: now[0])
    assert bucket.allow() and bucket.allow()
    assert not bucket.allow()
    now[0] = 0.5  # half a second refills exactly one token
    assert bucket.allow()
    assert not bucket.allow()
    print("All checks passed.")`,
  note:
    'Say the limitation yourself: this limiter is per process, so several workers each get their own bucket and the real cap multiplies. At scale the counter moves to Redis with an atomic script — that answer is usually the rest of the question.',
};

const monitor = {
  title: 'Uptime + SSL expiry monitor — SQLite history, plain urllib',
  folder: 'monitor/',
  file: 'monitor.py',
  intro:
    'The first tool worth building in any support job: fetch each site, record the status in SQLite, and alert when it is down or when the certificate has 15 days or less left. Everything is stdlib — urllib, ssl, sqlite3.',
  steps: [
    'No packages. fetch() returns 0 instead of raising, so a dead site becomes data instead of a crash.',
    'Run python monitor.py. It starts a local server, checks it (200, no alert), checks with 9 days left (alert), stops the server, checks again (DOWN), and verifies three history rows.',
    'Interview answer: poll, store, compare thresholds, notify. The poller is a loop and the thresholds are a pure function.',
    'The certificate half needs real internet; point cert_days at any https host when you have network. The self-check covers everything else.',
  ],
  structure: String.raw`└── monitor.py`,
  commands: String.raw`python monitor.py`,
  env: String.raw`# no .env — nothing secret in this project`,
  requirements: String.raw`# nothing to install — standard library only`,
  code: String.raw`import socket
import sqlite3
import ssl
import threading
import urllib.request
from datetime import datetime, timezone


def fetch(url, timeout=5):
    try:
        with urllib.request.urlopen(url, timeout=timeout) as response:
            return response.status
    except Exception:
        return 0


def cert_days(host):
    context = ssl.create_default_context()
    with socket.create_connection((host, 443), timeout=5) as raw:
        with context.wrap_socket(raw, server_hostname=host) as tls:
            expires = tls.getpeercert()["notAfter"]
    when = datetime.strptime(expires, "%b %d %H:%M:%S %Y %Z").replace(tzinfo=timezone.utc)
    return (when - datetime.now(timezone.utc)).days


def alert(status, days):
    if status == 0:
        return "DOWN"
    if days is not None and days <= 15:
        return f"certificate expires in {days} days"
    return None


def check(connection, url, days=None):
    status = fetch(url)
    connection.execute(
        "INSERT INTO checks (url, status, days) VALUES (?, ?, ?)",
        (url, status, days),
    )
    connection.commit()
    return alert(status, days)


if __name__ == "__main__":
    from http.server import BaseHTTPRequestHandler, HTTPServer

    class Ok(BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200)
            self.end_headers()

        def log_message(self, *args):
            pass

    server = HTTPServer(("127.0.0.1", 0), Ok)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"

    connection = sqlite3.connect(":memory:")
    connection.execute("CREATE TABLE checks (url TEXT, status INT, days INT)")

    assert check(connection, url) is None
    assert check(connection, url, days=9) == "certificate expires in 9 days"
    server.shutdown()
    assert check(connection, url) == "DOWN"
    assert connection.execute("SELECT COUNT(*) FROM checks").fetchone()[0] == 3
    print("All checks passed.")`,
  note:
    'Swap :memory: for monitor.db to keep history, then run the loop from cron or a systemd timer. cert_days parses notAfter with strptime, which expects C-locale month names — mention that if they ask about failure modes.',
};

const logTriage = {
  title: 'Log triage in one script — errors, IPs, worst hour',
  folder: 'log-triage/',
  file: 'log_triage.py',
  intro:
    'Incident time, no chat window, one log file: this script turns nginx lines into the numbers you actually read out — request count, error rate, top path, top IP and the hour with the most errors.',
  steps: [
    'Standard library: one compiled regex and Counter. Lines that do not match are skipped, not fatal.',
    'Run python log_triage.py. Six real lines plus one noise line go in; the asserts pin every reported number.',
    'Interview answer: parse once into rows, then count. Parsing and aggregation stay separate so the numbers are testable without a server.',
    'Practice: add slowest request or top status code. The shape stays the same.',
  ],
  structure: String.raw`├── log_triage.py
└── sample.log       (paste real lines here and run triage on the text)`,
  commands: String.raw`python log_triage.py`,
  env: String.raw`# no .env — nothing secret in this project`,
  requirements: String.raw`# nothing to install — standard library only`,
  code: String.raw`import re
from collections import Counter

LINE = re.compile(
    r'(?P<ip>\d+\.\d+\.\d+\.\d+) \S+ \S+ \[(?P<time>[^\]]+)\] '
    r'"(?P<method>[A-Z]+) (?P<path>\S+) [^"]*" (?P<status>\d{3}) (?P<size>\S+)'
)

SAMPLE = """10.0.0.1 - - [20/Nov/2026:10:01:00 +0530] "GET /pricing HTTP/1.1" 200 812
10.0.0.2 - - [20/Nov/2026:10:02:00 +0530] "GET /pricing HTTP/1.1" 200 812
10.0.0.1 - - [20/Nov/2026:10:03:00 +0530] "POST /login HTTP/1.1" 500 102
10.0.0.3 - - [20/Nov/2026:11:04:00 +0530] "GET /missing HTTP/1.1" 404 44
10.0.0.1 - - [20/Nov/2026:11:05:00 +0530] "GET /pricing HTTP/1.1" 200 812
10.0.0.4 - - [20/Nov/2026:11:06:00 +0530] "POST /login HTTP/1.1" 502 90
this line is noise and must be ignored
"""


def triage(text):
    rows = [match.groupdict() for match in LINE.finditer(text)]
    errors = [row for row in rows if row["status"][0] in "45"]
    hours = Counter(row["time"].split(":")[1] for row in errors)
    return {
        "requests": len(rows),
        "error_rate": f"{len(errors) * 100 // len(rows)}%",
        "top_path": Counter(row["path"] for row in rows).most_common(1)[0][0],
        "top_ip": Counter(row["ip"] for row in rows).most_common(1)[0][0],
        "worst_hour": hours.most_common(1)[0][0],
    }


if __name__ == "__main__":
    report = triage(SAMPLE)
    assert report["requests"] == 6
    assert report["error_rate"] == "50%"
    assert report["top_path"] == "/pricing"
    assert report["top_ip"] == "10.0.0.1"
    assert report["worst_hour"] == "11"
    print("All checks passed.")`,
  note:
    'The regex is tied to the combined format; IIS or JSON logs need a different LINE pattern, not a different design. For multi-GB files read line by line instead of .read() — the aggregation code does not change.',
};

const backup = {
  title: 'Incremental backup + restore — hash manifest, changed files only',
  folder: 'backup/',
  file: 'backup.py',
  intro:
    'A backup you can explain in three sentences: hash every file, copy only the ones whose hash changed since the last manifest, restore by reading the manifest back. No tools, no cloud, no AI.',
  steps: [
    'Standard library only: hashlib for the hash, shutil for the copy, a JSON manifest for memory between runs.',
    'Run python backup.py. First run copies two files, second run copies zero, one edit copies one, and restore rebuilds the tree byte for byte.',
    'Interview answer: a content hash beats timestamps, the manifest is the state, restore is a plain replay.',
    'Practice: add a prune step for deleted files and run the asserts again.',
  ],
  structure: String.raw`├── backup.py
└── source/  backup/  restored/     (the self-check builds these in a temp folder)`,
  commands: String.raw`python backup.py`,
  env: String.raw`# no .env — nothing secret in this project`,
  requirements: String.raw`# nothing to install — standard library only`,
  code: String.raw`import hashlib
import json
import os
import shutil
import tempfile


def digest(path):
    hasher = hashlib.sha256()
    with open(path, "rb") as file:
        for block in iter(lambda: file.read(65536), b""):
            hasher.update(block)
    return hasher.hexdigest()


def snapshot(source, target):
    manifest_path = os.path.join(target, "manifest.json")
    try:
        with open(manifest_path, encoding="utf-8") as file:
            manifest = json.load(file)
    except FileNotFoundError:
        manifest = {}

    copied = 0
    for folder, _, names in os.walk(source):
        for name in names:
            full = os.path.join(folder, name)
            relative = os.path.relpath(full, source)
            stamp = digest(full)
            if manifest.get(relative) == stamp:
                continue  # unchanged since the last run
            destination = os.path.join(target, "files", relative)
            os.makedirs(os.path.dirname(destination), exist_ok=True)
            shutil.copy2(full, destination)
            manifest[relative] = stamp
            copied += 1

    with open(manifest_path, "w", encoding="utf-8") as file:
        json.dump(manifest, file, indent=1, sort_keys=True)
    return copied


def restore(target, destination):
    with open(os.path.join(target, "manifest.json"), encoding="utf-8") as file:
        manifest = json.load(file)
    for relative in manifest:
        copy_to = os.path.join(destination, relative)
        os.makedirs(os.path.dirname(copy_to) or destination, exist_ok=True)
        shutil.copy2(os.path.join(target, "files", relative), copy_to)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder:
        source = os.path.join(folder, "site")
        target = os.path.join(folder, "backup")
        os.makedirs(os.path.join(source, "css"))

        with open(os.path.join(source, "index.html"), "w") as file:
            file.write("<h1>v1</h1>")
        with open(os.path.join(source, "css", "app.css"), "w") as file:
            file.write("body { color: red }")

        assert snapshot(source, target) == 2
        assert snapshot(source, target) == 0  # nothing changed, nothing copied

        with open(os.path.join(source, "index.html"), "w") as file:
            file.write("<h1>v2</h1>")
        assert snapshot(source, target) == 1  # only the edited file moved

        restored = os.path.join(folder, "restored")
        restore(target, restored)
        with open(os.path.join(restored, "index.html")) as file:
            assert file.read() == "<h1>v2</h1>"
        assert os.path.exists(os.path.join(restored, "css", "app.css"))
    print("All checks passed.")`,
  note:
    'Restore works only while manifest.json and files/ stay together, so ship them as one folder. Deleted source files are not removed from the backup; that needs an explicit prune step, which is the safe default.',
};

const pageWatch = {
  title: 'Website change watcher — fingerprint + SQLite',
  folder: 'page-watch/',
  file: 'watch.py',
  intro:
    'Watch a page that matters (results, prices, stock) without any AI: download it, hash the text, compare with the last hash in SQLite, and report new, changed or same. Swapping the notifier is a few lines.',
  steps: [
    'Standard library: urllib to fetch, hashlib to fingerprint, sqlite3 to remember. The fetcher is a parameter, so the test never touches the network.',
    'Run python watch.py. First run is new, second is same, an edited page is changed.',
    'Interview answer: polling plus a content hash plus last-seen state, and notify only on a transition.',
    'Practice: pass the real download function instead of the fake one and try it on a page you control first.',
  ],
  structure: String.raw`└── watch.py`,
  commands: String.raw`python watch.py`,
  env: String.raw`# no .env — nothing secret in this project`,
  requirements: String.raw`# nothing to install — standard library only`,
  code: String.raw`import hashlib
import sqlite3
import urllib.request


def download(url, timeout=10):
    with urllib.request.urlopen(url, timeout=timeout) as response:
        return response.read().decode("utf-8", "replace")


def fingerprint(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]


def watch(connection, url, fetcher=download):
    stamp = fingerprint(fetcher(url))
    row = connection.execute("SELECT stamp FROM pages WHERE url = ?", (url,)).fetchone()
    if row is None:
        connection.execute("INSERT INTO pages (url, stamp) VALUES (?, ?)", (url, stamp))
        result = "new"
    elif row[0] != stamp:
        connection.execute("UPDATE pages SET stamp = ? WHERE url = ?", (stamp, url))
        result = "changed"
    else:
        result = "same"
    connection.commit()
    return result


if __name__ == "__main__":
    page = ["results: pending"]

    def fake_fetch(url):
        return page[0]

    connection = sqlite3.connect(":memory:")
    connection.execute("CREATE TABLE pages (url TEXT PRIMARY KEY, stamp TEXT)")
    url = "https://example.com/results"

    assert watch(connection, url, fake_fetch) == "new"
    assert watch(connection, url, fake_fetch) == "same"
    page[0] = "results: PASSED"
    assert watch(connection, url, fake_fetch) == "changed"
    print("All checks passed.")`,
  note:
    'Hashing the whole page catches any change, including ads and timestamps; hash the section that matters when that gets noisy. Polling every minute is fine for a handful of pages — at hundreds, ask about site rate limits.',
};

const vault = {
  title: 'Offline encrypted vault — PBKDF2 + Fernet, one file',
  folder: 'vault/',
  file: 'vault.py',
  intro:
    'A notes file that is useless without the password: random salt, PBKDF2 key derivation, Fernet encryption, and a wrong password fails instead of returning garbage. Personal or shop use, fully offline.',
  steps: [
    'One package: pip install cryptography. Everything else is stdlib. Never hand-roll crypto in an interview — say why.',
    'Run python vault.py. It saves notes, proves the plaintext is not in the file, loads them back, and confirms a wrong password raises instead of opening.',
    'Interview answer: salt per file, slow KDF against guessing, authenticated encryption so tampering is detected.',
    'Practice: add a command that decrypts and prints only the keys. The crypto stays untouched.',
  ],
  structure: String.raw`├── vault.py
└── notes.vault      (salt + encrypted payload, binary)`,
  commands: String.raw`pip install cryptography
python vault.py`,
  env: String.raw`# no .env — the password is typed at run time, never stored`,
  requirements: String.raw`cryptography`,
  code: String.raw`import base64
import json
import os

from cryptography.fernet import Fernet, InvalidToken
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC


def derive(password, salt):
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=390000,
    )
    return base64.urlsafe_b64encode(kdf.derive(password.encode("utf-8")))


def save(path, password, notes):
    salt = os.urandom(16)
    token = Fernet(derive(password, salt)).encrypt(json.dumps(notes).encode("utf-8"))
    with open(path, "wb") as file:
        file.write(salt + token)


def load(path, password):
    with open(path, "rb") as file:
        blob = file.read()
    plain = Fernet(derive(password, blob[:16])).decrypt(blob[16:])
    return json.loads(plain)


if __name__ == "__main__":
    import tempfile

    with tempfile.TemporaryDirectory() as folder:
        path = os.path.join(folder, "notes.vault")
        notes = {"wifi": "shop-guest-2026", "pin": "4021"}

        save(path, "correct horse battery", notes)
        with open(path, "rb") as file:
            assert b"shop-guest" not in file.read()  # plaintext never reaches the file

        assert load(path, "correct horse battery") == notes
        try:
            load(path, "wrong password")
            raise AssertionError("wrong password must not open the vault")
        except InvalidToken:
            pass
    print("All checks passed.")`,
  note:
    'This is single-user, single-file crypto with a password you choose: lose the password and the data is gone, with no recovery. For team secrets use a real secret manager — saying that in an interview shows judgement.',
};

const billing = {
  title: 'Shop billing core — SQLite, money in paise',
  folder: 'shop-billing/',
  file: 'billing.py',
  intro:
    'The offline billing engine for a local shop: items, bills and lines in SQLite, totals computed in integer paise so nothing drifts, and a receipt built with one join. The core is testable; a Tkinter screen goes on top later.',
  steps: [
    'Standard library: sqlite3 only, and money is stored as integer paise — never floats.',
    'Run python billing.py. Two items, a two-chai-plus-samosa bill, the exact receipt text and the line count are all asserted.',
    'Interview answer: copy the price onto the line at billing time, keep totals in integers, build the receipt with a join.',
    'Practice: add a day-total query with its own assert. The schema stays as it is.',
  ],
  structure: String.raw`├── billing.py
└── shop.db          (swap :memory: for this to keep data)`,
  commands: String.raw`python billing.py`,
  env: String.raw`# no .env — nothing secret in this project`,
  requirements: String.raw`# nothing to install — standard library only`,
  code: String.raw`import sqlite3

SCHEMA = """
CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL, paise INTEGER NOT NULL);
CREATE TABLE bills (id INTEGER PRIMARY KEY, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE lines (
    bill_id INTEGER NOT NULL,
    item_id INTEGER NOT NULL,
    qty INTEGER NOT NULL,
    paise INTEGER NOT NULL
);
"""


def add_item(connection, name, rupees):
    # money lives in paise (integers) so totals never drift
    cursor = connection.execute(
        "INSERT INTO items (name, paise) VALUES (?, ?)",
        (name, round(rupees * 100)),
    )
    connection.commit()
    return cursor.lastrowid


def new_bill(connection, cart):
    bill_id = connection.execute("INSERT INTO bills DEFAULT VALUES").lastrowid
    total = 0
    for item_id, qty in cart:
        price = connection.execute("SELECT paise FROM items WHERE id = ?", (item_id,)).fetchone()[0]
        paise = price * qty
        total += paise
        connection.execute(
            "INSERT INTO lines (bill_id, item_id, qty, paise) VALUES (?, ?, ?, ?)",
            (bill_id, item_id, qty, paise),
        )
    connection.commit()
    return bill_id, total


def receipt(connection, bill_id):
    rows = connection.execute(
        """
        SELECT i.name, l.qty, l.paise
        FROM lines l
        JOIN items i ON i.id = l.item_id
        WHERE l.bill_id = ?
        ORDER BY i.name
        """,
        (bill_id,),
    ).fetchall()
    text = [f"{name} x{qty}  {paise / 100:.2f}" for name, qty, paise in rows]
    text.append(f"TOTAL  {sum(paise for _, _, paise in rows) / 100:.2f}")
    return "\n".join(text)


if __name__ == "__main__":
    connection = sqlite3.connect(":memory:")
    connection.executescript(SCHEMA)

    chai = add_item(connection, "chai", 12.50)
    samosa = add_item(connection, "samosa", 15)

    bill_id, total = new_bill(connection, [(chai, 2), (samosa, 1)])
    assert total == 4000  # 4 rupees and 0 paise, kept as an integer

    assert receipt(connection, bill_id) == "chai x2  25.00\nsamosa x1  15.00\nTOTAL  40.00"
    lines = connection.execute("SELECT COUNT(*) FROM lines WHERE bill_id = ?", (bill_id,)).fetchone()[0]
    assert lines == 2
    print("All checks passed.")`,
  note:
    'Paise-as-integers is the habit that survives every refactor; the two-decimal format is presentation only. No stock tracking and no discounts yet — those are separate tables, not changes to this core.',
};

const llmStdlib = {
  title: 'LLM API with stdlib only — key given, no SDK, no chat UI',
  folder: 'llm-stdlib/',
  file: 'chat.py',
  intro:
    'The exact interview case: they hand you an API key and nothing else. Build the call yourself — JSON body, Bearer header, timeout, retry with backoff on 429 and 5xx — and test it against a fake server on localhost.',
  steps: [
    'Standard library: urllib.request and json. No SDK, no framework, no chat window.',
    'Run python chat.py. A local fake API records the Authorization header and body, returns a canned answer, and the asserts check both sides.',
    'Interview answer: one POST, three failure behaviours (timeout, 429/5xx retry, everything else raises), and the key only on the server.',
    'Practice: point host at the real API with the key in an environment variable. The function signature does not change.',
  ],
  structure: String.raw`├── chat.py
└── reply.txt        (nothing yet — print or pipe the answer)`,
  commands: String.raw`python chat.py`,
  env: String.raw`GROQ_API_KEY=gsk_...        # server side only, never in frontend code`,
  requirements: String.raw`# nothing to install — standard library only`,
  code: String.raw`import json
import time
import urllib.error
import urllib.request


def chat(messages, api_key, host="https://api.groq.com", model="llama-3.3-70b-versatile", timeout=30):
    body = json.dumps({"model": model, "messages": messages}).encode("utf-8")
    url = f"{host}/openai/v1/chat/completions"

    for attempt in range(3):
        request = urllib.request.Request(
            url,
            data=body,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                return json.load(response)["choices"][0]["message"]["content"]
        except urllib.error.HTTPError as error:
            if error.code in (429, 500, 502, 503) and attempt < 2:
                time.sleep(2 ** attempt)  # back off, then retry
                continue
            raise


if __name__ == "__main__":
    import threading
    from http.server import BaseHTTPRequestHandler, HTTPServer

    seen = {}

    class FakeAPI(BaseHTTPRequestHandler):
        def do_POST(self):
            length = int(self.headers["Content-Length"])
            seen["body"] = json.loads(self.rfile.read(length))
            seen["auth"] = self.headers["Authorization"]
            payload = json.dumps(
                {"choices": [{"message": {"content": "hi from fake"}}]}
            ).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)

        def log_message(self, *args):
            pass

    server = HTTPServer(("127.0.0.1", 0), FakeAPI)
    threading.Thread(target=server.serve_forever, daemon=True).start()

    reply = chat(
        [{"role": "user", "content": "hello"}],
        api_key="test-key",
        host=f"http://127.0.0.1:{server.server_port}",
    )
    assert reply == "hi from fake"
    assert seen["auth"] == "Bearer test-key"
    assert seen["body"]["messages"][0]["content"] == "hello"
    print("All checks passed.")`,
  note:
    'The key must never reach browser code: this file stays on the server and the frontend talks to your endpoint. Retries cover only 429/500/502/503; a 401 means the key is wrong and retrying would hide that. The two-second backoff cap keeps one request from hanging a page.',
};

// Each entry becomes a card on the Build page; clicking it opens the full guide.
export const buildTopics = [
  terminalChat,
  documentChat,
  voiceChat,
  dsaPack,
  sqlDrills,
  httpServer,
  kvStore,
  limits,
  monitor,
  logTriage,
  backup,
  pageWatch,
  vault,
  billing,
  llmStdlib,
];