# Studio gate + content API. The passcode, the session token and all studio text
# live here only — nothing in the React bundle reveals them.
import hashlib
import hmac
import os
import time

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException, Request, Response
from pydantic import BaseModel

load_dotenv()

PASSCODE = os.getenv("STUDIO_PASSCODE")
COOKIE = "studio_session"
SESSION_SECONDS = 7 * 24 * 3600
MAX_FAILS = 3
FAIL_WINDOW = 10 * 60

# shortcut: per-process memory — a redeploy or a second instance forgets the
# lockout; move to a shared store if this ever runs multi-instance.
_failures: dict[str, list[float]] = {}

router = APIRouter()


class PasscodeRequest(BaseModel):
    passcode: str


def _sign(expiry: int) -> str:
    # Signing key is derived from the passcode, so changing it logs everyone out.
    secret = hashlib.sha256(f"studio-session:{PASSCODE}".encode()).digest()
    return hmac.new(secret, str(expiry).encode(), hashlib.sha256).hexdigest()


def _token() -> str:
    expiry = int(time.time()) + SESSION_SECONDS
    return f"{expiry}.{_sign(expiry)}"


def _valid(token: str | None) -> bool:
    if not PASSCODE or not token:
        return False
    try:
        expiry_text, signature = token.split(".", 1)
        expiry = int(expiry_text)
    except ValueError:
        return False
    return expiry > time.time() and hmac.compare_digest(signature, _sign(expiry))


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    return forwarded.split(",")[0].strip() or (request.client.host if request.client else "?")


def _bearer(request: Request) -> str | None:
    header = request.headers.get("authorization", "")
    return header[7:] if header.startswith("Bearer ") else None


@router.post("/api/studio")
def studio_login(body: PasscodeRequest, request: Request, response: Response):
    if not PASSCODE:
        raise HTTPException(500, "STUDIO_PASSCODE is not set on the server")

    now = time.time()
    ip = _client_ip(request)
    recent = [t for t in _failures.get(ip, []) if now - t < FAIL_WINDOW]
    _failures[ip] = recent
    if len(recent) >= MAX_FAILS:
        raise HTTPException(429, "Too many wrong attempts. Try again in a few minutes.")

    if not hmac.compare_digest(body.passcode, PASSCODE):
        recent.append(now)
        raise HTTPException(401, "Wrong passcode")

    _failures.pop(ip, None)
    # The token goes back in the response body; the app keeps it in memory only,
    # so every visit starts with the passcode again. Also drops any cookie issued
    # by the older cookie-based version.
    response.delete_cookie(COOKIE, path="/")
    return {"ok": True, "token": _token()}


@router.get("/api/studio")
def studio_content(request: Request, response: Response):
    if not _valid(_bearer(request)):
        raise HTTPException(401, "Not authenticated")
    # Private content must never sit in a shared or browser cache.
    response.headers["Cache-Control"] = "no-store"
    return {"ok": True, **CONTENT}


app = FastAPI(title="Studio")
app.include_router(router)


CONTENT = {'studioHome': {'phrases': ['Python tricks and tips', 'System design tips by me', 'Instagram: @_prxam_'],
                'instagram': {'label': '@_prxam_', 'url': 'https://www.instagram.com/_prxam_/'},
                'astha': {'name': 'ASTHA Provides',
                          'url': 'https://asthaprovides.in/',
                          'blurb': 'Website design for local businesses — built and running live.'}},
 'pythonPrograms': [{'title': 'Second largest',
                     'code': 'arr = [10, 20, 4, 9, 5]\n'
                             'second_largest = sorted(set(arr))[-2]\n'
                             'print(second_largest)\n'},
                    {'title': 'Anagram',
                     'code': 's1 = input("First string: ")\n'
                             's2 = input("Second string: ")\n'
                             'print(sorted(s1) == sorted(s2))\n',
                     'stdin': 'listen\nsilent'},
                    {'title': 'Reverse string', 'code': 's = "hello"\nprint(s[::-1])\n'},
                    {'title': 'Palindrome',
                     'code': 's = "madam"\nprint("Palindrome" if s == s[::-1] else "Not Palindrome")\n'},
                    {'title': 'Duplicates',
                     'code': 'my_list = [1, 2, 3, 4, 3, 2, 1]\n'
                             'duplicates = []\n'
                             'for x in my_list:\n'
                             '    if my_list.count(x) > 1 and x not in duplicates:\n'
                             '        duplicates.append(x)\n'
                             'print(duplicates)\n'},
                    {'title': 'Factorial', 'code': 'f = 1\nfor i in range(1, 6):\n    f *= i\nprint(f)\n'},
                    {'title': 'Char frequency',
                     'code': 's = "hello"\nprint({ch: s.count(ch) for ch in set(s)})\n'},
                    {'title': 'Prime check',
                     'code': 'n = 17\n'
                             'print(\n'
                             '    "Prime" if n > 1 and all(n % i != 0 for i in range(2, n))\n'
                             '    else "Not Prime"\n'
                             ')\n'},
                    {'title': 'Fibonacci',
                     'code': 'n = int(input("Enter number: "))\n'
                             'a, b = 0, 1\n'
                             'for i in range(n):\n'
                             '    print(a, end=" ")\n'
                             '    a, b = b, a + b\n',
                     'stdin': '10'},
                    {'title': 'Sum of digits',
                     'code': 'n = input("Enter a number: ")\nprint(sum(map(int, n)))\n',
                     'stdin': '12345'},
                    {'title': 'Unique list',
                     'code': 'my_list = [1, 2, 2, 3, 4, 9, 5]\n'
                             'unique_list = list(set(my_list))\n'
                             'print(unique_list)\n'},
                    {'title': 'Min & max',
                     'code': 'numbers = [1, 2, 3, 4, 5]\n'
                             'print("Largest:", max(numbers))\n'
                             'print("Smallest:", min(numbers))\n'},
                    {'title': 'Input list',
                     'code': 'numbers = list(map(\n'
                             '    int,\n'
                             '    input("Enter numbers separated by spaces: ").split()))\n'
                             'print(numbers)\n',
                     'stdin': '4 8 15 16 23 42'},
                    {'title': 'Second largest (no sort)',
                     'code': 'arr = [10, 20, 5, 30, 15]\n'
                             "first = second = float('-inf')\n"
                             'for n in arr:\n'
                             '    if n > first:\n'
                             '        second = first\n'
                             '        first = n\n'
                             '    elif n > second and n != first:\n'
                             '        second = n\n'
                             'print(second)\n'},
                    {'title': 'Merge sorted', 'code': 'a = [1, 3, 5]\nb = [2, 4, 6]\nprint(sorted(a + b))\n'},
                    {'title': 'Find index',
                     'code': 'a = [1, 3, 7, 9]\nprint(a.index(7) if 7 in a else -1)\n'},
                    {'title': 'Bubble sort',
                     'code': 'arr = [5, 2, 8, 1, 3]\n'
                             'for i in range(len(arr)):\n'
                             '    for j in range(len(arr) - i - 1):\n'
                             '        if arr[j] > arr[j + 1]:\n'
                             '            arr[j], arr[j + 1] = arr[j + 1], arr[j]\n'
                             'print(arr)\n'},
                    {'title': 'Binary search',
                     'code': 'arr = [1, 3, 7, 9]\n'
                             'target = 7\n'
                             'left = 0\n'
                             'right = len(arr) - 1\n'
                             'while left <= right:\n'
                             '    mid = (left + right) // 2\n'
                             '    if arr[mid] == target:\n'
                             '        print(mid)\n'
                             '        break\n'
                             '    elif arr[mid] < target:\n'
                             '        left = mid + 1\n'
                             '    else:\n'
                             '        right = mid - 1\n'
                             'else:\n'
                             '    print(-1)\n'}],
 'buildTopics': [{'title': 'Terminal AI chat — Python, Groq API, python-dotenv',
                  'folder': 'terminal-chat/',
                  'file': 'app.py',
                  'intro': 'A terminal chat app in plain Python: you type, Groq answers, and the message '
                           'history is sent back on every turn so the model remembers the conversation. No '
                           'framework, no UI.',
                  'commands': 'python -m venv .venv\n'
                              '.venv\\Scripts\\activate        # Windows\n'
                              '# source .venv/bin/activate   # macOS / Linux\n'
                              'pip install groq python-dotenv',
                  'structure': '├── app.py\n├── requirements.txt\n└── .env',
                  'steps': ['Create an empty folder, open a terminal in it and make a virtual environment '
                            'with the commands below — this keeps the two packages out of your system '
                            'Python.',
                            'Install the Groq SDK and python-dotenv, then create the three files shown in '
                            'the folder structure.',
                            'Get an API key from console.groq.com and put it in .env as GROQ_API_KEY. The '
                            'key never goes inside app.py and .env never goes into git.',
                            'Run python app.py, type a message, and press Ctrl+C or type exit to quit.'],
                  'env': 'GROQ_API_KEY=your_key_here',
                  'requirements': 'groq\npython-dotenv',
                  'code': 'import os\n'
                          '\n'
                          'from dotenv import load_dotenv\n'
                          'from groq import Groq\n'
                          '\n'
                          'load_dotenv()\n'
                          '\n'
                          'client = Groq(api_key=os.getenv("GROQ_API_KEY"))\n'
                          'MODEL = "openai/gpt-oss-120b"\n'
                          '\n'
                          'messages = [\n'
                          '    {"role": "system", "content": "You are a helpful terminal assistant."}\n'
                          ']\n'
                          '\n'
                          'print("Terminal chat ready. Type \'exit\' to quit.\\n")\n'
                          '\n'
                          'while True:\n'
                          '    user_input = input("You: ").strip()\n'
                          '    if not user_input:\n'
                          '        continue\n'
                          '    if user_input.lower() in {"exit", "quit"}:\n'
                          '        break\n'
                          '\n'
                          '    messages.append({"role": "user", "content": user_input})\n'
                          '\n'
                          '    response = client.chat.completions.create(\n'
                          '        model=MODEL,\n'
                          '        messages=messages,\n'
                          '    )\n'
                          '    reply = response.choices[0].message.content\n'
                          '\n'
                          '    messages.append({"role": "assistant", "content": reply})\n'
                          '    print("\\nAI: " + reply + "\\n")',
                  'note': 'Keep .env out of git (add it to .gitignore). Swap MODEL for any chat model your '
                          "Groq key can access — if a model returns 404, list the key's models in the Groq "
                          'console and pick one from there.'},
                 {'title': 'PDF / PPT AI chat system — Python, Groq API, pypdf, python-pptx',
                  'folder': 'doc-chat/',
                  'file': 'app.py',
                  'intro': 'Load one or several PDF/PPTX files in the terminal, then ask questions about '
                           'them. Each turn pulls the most relevant excerpts from all loaded files and sends '
                           'only those to Groq, so the model answers from your documents instead of '
                           'guessing.',
                  'steps': ['Make a virtual environment and install the four packages — Groq, python-dotenv, '
                            'pypdf (reads PDFs) and python-pptx (reads .pptx slides).',
                            'Get an API key from console.groq.com and put it in .env as GROQ_API_KEY. Never '
                            'paste the key into app.py, and keep .env out of git.',
                            'Run python app.py, then type the path of each PDF/PPTX file — one per line, '
                            'quotes optional. Press Enter on an empty line when done.',
                            'Ask questions. For a question across multiple files, name the files in the '
                            'question ("compare a.pdf and b.pptx") and mention them in the answer.',
                            'Type exit or press Ctrl+C to quit.'],
                  'structure': '├── app.py\n├── requirements.txt\n└── .env',
                  'commands': 'python -m venv .venv\n'
                              '.venv\\Scripts\\activate        # Windows\n'
                              '# source .venv/bin/activate   # macOS / Linux\n'
                              'pip install groq python-dotenv pypdf python-pptx',
                  'env': 'GROQ_API_KEY=your_key_here',
                  'requirements': 'groq\npython-dotenv\npypdf\npython-pptx',
                  'code': 'import os\n'
                          'import re\n'
                          '\n'
                          'from dotenv import load_dotenv\n'
                          'from groq import Groq\n'
                          'from pptx import Presentation\n'
                          'from pypdf import PdfReader\n'
                          '\n'
                          'load_dotenv()\n'
                          '\n'
                          'client = Groq(api_key=os.getenv("GROQ_API_KEY"))\n'
                          'MODEL = "openai/gpt-oss-120b"\n'
                          '\n'
                          '\n'
                          'def read_pdf(path):\n'
                          '    return "\\n".join(page.extract_text() or "" for page in '
                          'PdfReader(path).pages)\n'
                          '\n'
                          '\n'
                          'def read_pptx(path):\n'
                          '    lines = []\n'
                          '    for slide in Presentation(path).slides:\n'
                          '        for shape in slide.shapes:\n'
                          '            if shape.has_text_frame:\n'
                          '                lines.append(shape.text_frame.text)\n'
                          '    return "\\n".join(lines)\n'
                          '\n'
                          '\n'
                          'def load_docs(paths):\n'
                          '    docs = {}\n'
                          '    for path in paths:\n'
                          '        ext = os.path.splitext(path)[1].lower()\n'
                          '        if ext == ".pdf":\n'
                          '            docs[path] = read_pdf(path)\n'
                          '        elif ext == ".pptx":\n'
                          '            docs[path] = read_pptx(path)\n'
                          '        else:\n'
                          '            print("Skipped (only .pdf and .pptx):", path)\n'
                          '    return docs\n'
                          '\n'
                          '\n'
                          'def chunks(text, words_per_chunk=120):\n'
                          '    words = text.split()\n'
                          '    return [" ".join(words[i:i + words_per_chunk])\n'
                          '            for i in range(0, len(words), words_per_chunk)]\n'
                          '\n'
                          '\n'
                          'def best_excerpts(docs, question, k=4):\n'
                          '    terms = {w for w in re.findall(r"[a-z0-9]+", question.lower()) if len(w) > '
                          '2}\n'
                          '    scored = []\n'
                          '    for name, text in docs.items():\n'
                          '        for chunk in chunks(text):\n'
                          '            score = sum(chunk.lower().count(term) for term in terms)\n'
                          '            scored.append((score, name, chunk))\n'
                          '    scored.sort(key=lambda item: item[0], reverse=True)\n'
                          '    return [item for item in scored[:k] if item[0] > 0]\n'
                          '\n'
                          '\n'
                          'print("Enter .pdf/.pptx paths, one per line. Blank line to start.")\n'
                          'paths = []\n'
                          'while True:\n'
                          '    path = input("File: ").strip().strip(\'"\')\n'
                          '    if not path:\n'
                          '        break\n'
                          '    paths.append(path)\n'
                          '\n'
                          'docs = load_docs(paths)\n'
                          'if not docs:\n'
                          '    raise SystemExit("No readable documents.")\n'
                          '\n'
                          'for name, text in docs.items():\n'
                          '    print(f"  {name}: {len(text.split())} words")\n'
                          '\n'
                          'print("\\nAsk questions about the uploaded documents. Type \'exit\' to '
                          'quit.\\n")\n'
                          '\n'
                          'messages = [\n'
                          '    {\n'
                          '        "role": "system",\n'
                          '        "content": (\n'
                          '            "Answer using only the excerpts supplied in the user\'s message. "\n'
                          '            "If the answer is not there, say so plainly and explain which part "\n'
                          '            "of the question the documents do not cover. Name the file each "\n'
                          '            "fact came from. Loaded files: " + ", ".join(docs)\n'
                          '        ),\n'
                          '    }\n'
                          ']\n'
                          '\n'
                          'while True:\n'
                          '    question = input("You: ").strip()\n'
                          '    if not question:\n'
                          '        continue\n'
                          '    if question.lower() in {"exit", "quit"}:\n'
                          '        break\n'
                          '\n'
                          '    picks = best_excerpts(docs, question)\n'
                          '    excerpts = "\\n\\n".join(f"[{name}]\\n{chunk}" for _, name, chunk in picks)\n'
                          '    if not excerpts:\n'
                          '        excerpts = "(no matching text found in the documents)"\n'
                          '\n'
                          '    messages.append(\n'
                          '        {"role": "user", "content": f"Excerpts:\\n{excerpts}\\n\\nQuestion: '
                          '{question}"}\n'
                          '    )\n'
                          '    response = client.chat.completions.create(model=MODEL, messages=messages)\n'
                          '    reply = response.choices[0].message.content\n'
                          '\n'
                          '    messages.append({"role": "assistant", "content": reply})\n'
                          '    print("\\nAI: " + reply + "\\n")',
                  'note': 'python-pptx reads .pptx only — re-save old .ppt files as .pptx first. Retrieval '
                          'here is keyword scoring, not embeddings: free and offline, but if answers miss '
                          'content in a very long PDF, lower words_per_chunk or raise k. The conversation '
                          'history keeps every excerpt sent so far, so very long sessions hit the model '
                          'token limit — restart for a fresh session.'},
                 {'title': 'Voice-to-voice AI chat system — Python, Groq API, SpeechRecognition, pyttsx3',
                  'folder': 'voice-chat/',
                  'file': 'app.py',
                  'intro': 'Speak into the microphone, see your words in the terminal, get the AI answer '
                           'both printed and spoken back. Speech-to-text runs through SpeechRecognition, the '
                           'answer comes from Groq, and pyttsx3 speaks it locally — no browser, no frontend.',
                  'steps': ['Make a virtual environment and install the packages. SpeechRecognition uses '
                            'your microphone through PyAudio; pyttsx3 speaks with the OS voice engine, so it '
                            'works offline.',
                            'Get an API key from console.groq.com and put it in .env as GROQ_API_KEY. Keep '
                            '.env out of git.',
                            'Run python app.py — it listens for a few seconds, prints what it heard, sends '
                            'it to Groq and speaks the reply.',
                            'Keep talking for a continuous conversation; the message history is sent on '
                            'every turn so the assistant remembers it.',
                            'Say "exit" or "quit" to stop, or press Ctrl+C.'],
                  'structure': '├── app.py\n├── requirements.txt\n└── .env',
                  'commands': 'python -m venv .venv\n'
                              '.venv\\Scripts\\activate        # Windows\n'
                              '# source .venv/bin/activate   # macOS / Linux\n'
                              'pip install groq python-dotenv SpeechRecognition pyaudio pyttsx3',
                  'env': 'GROQ_API_KEY=your_key_here',
                  'requirements': 'groq\npython-dotenv\nSpeechRecognition\npyaudio\npyttsx3',
                  'code': 'import os\n'
                          '\n'
                          'import pyttsx3\n'
                          'import speech_recognition as sr\n'
                          'from dotenv import load_dotenv\n'
                          'from groq import Groq\n'
                          '\n'
                          'load_dotenv()\n'
                          '\n'
                          'client = Groq(api_key=os.getenv("GROQ_API_KEY"))\n'
                          'MODEL = "openai/gpt-oss-120b"\n'
                          '\n'
                          'recognizer = sr.Recognizer()\n'
                          'speaker = pyttsx3.init()\n'
                          '\n'
                          '\n'
                          'def listen():\n'
                          '    with sr.Microphone() as source:\n'
                          '        recognizer.adjust_for_ambient_noise(source, duration=0.5)\n'
                          '        print("Listening… speak now.")\n'
                          '        audio = recognizer.listen(source)\n'
                          '    try:\n'
                          '        text = recognizer.recognize_google(audio)\n'
                          '        print("You:", text)\n'
                          '        return text\n'
                          '    except sr.UnknownValueError:\n'
                          '        print("(could not understand the audio)")\n'
                          '    except sr.RequestError as error:\n'
                          '        print("(speech service unavailable:", error, ")")\n'
                          '    return None\n'
                          '\n'
                          '\n'
                          'def speak(text):\n'
                          '    speaker.say(text)\n'
                          '    speaker.runAndWait()\n'
                          '\n'
                          '\n'
                          'messages = [\n'
                          '    {\n'
                          '        "role": "system",\n'
                          '        "content": "You are a helpful voice assistant. Keep answers short and '
                          'easy to speak.",\n'
                          '    }\n'
                          ']\n'
                          '\n'
                          'print("Voice chat ready. Say \'exit\' to quit.\\n")\n'
                          '\n'
                          'while True:\n'
                          '    question = listen()\n'
                          '    if not question:\n'
                          '        continue\n'
                          '    if question.lower().strip(" .!?") in {"exit", "quit"}:\n'
                          '        break\n'
                          '\n'
                          '    messages.append({"role": "user", "content": question})\n'
                          '    response = client.chat.completions.create(model=MODEL, messages=messages)\n'
                          '    reply = response.choices[0].message.content\n'
                          '\n'
                          '    messages.append({"role": "assistant", "content": reply})\n'
                          '    print("AI:", reply)\n'
                          '    speak(reply)\n'
                          '\n'
                          'speak("Goodbye.")',
                  'note': "recognize_google sends the audio clip to Google's free endpoint, so it needs "
                          'internet; for fully offline speech-to-text swap in vosk. If pyaudio fails to '
                          'install on Windows, run pip install pipwin then pipwin install pyaudio. pyttsx3 '
                          'uses the built-in OS voice — install a better one in Windows speech settings if '
                          'it sounds robotic.'},
                 {'title': 'DSA interview pack — 12 patterns in pure Python',
                  'folder': 'dsa-pack/',
                  'file': 'patterns.py',
                  'intro': 'Twelve patterns that show up in interviews and assessments where no assistant '
                           'and no libraries are allowed: two pointers, hashmap, sliding window, binary '
                           'search, stack, monotonic stack, BFS, DFS, heap, backtracking, linked list and '
                           'intervals. Each function is short enough to retype from memory, and the asserts '
                           'at the bottom check every one.',
                  'steps': ['No installation: patterns.py imports only the standard library, so it runs on '
                            'any machine with Python 3.10 or newer — no venv, no packages.',
                            'Run python patterns.py. The asserts at the bottom test every pattern; the run '
                            'ends with All checks passed only if all of them are right.',
                            'Retype practice: open a blank drills.py, pick one function and write it from '
                            'memory, then copy its assert lines across and run again.',
                            'What interviews want: name the pattern and its complexity before typing — the '
                            'O(...) comment above each function is that sentence.'],
                  'structure': '├── patterns.py\n└── drills.py        (blank file you practise in)',
                  'commands': 'python patterns.py\n'
                              '# practice: open a blank drills.py, retype one function, run its assert',
                  'env': '# no .env — nothing secret in this project',
                  'requirements': '# nothing to install — standard library only',
                  'code': 'import heapq\n'
                          '\n'
                          '\n'
                          'def two_sum_sorted(nums, target):\n'
                          '    # sorted input, two pointers, O(n) time, O(1) space\n'
                          '    left, right = 0, len(nums) - 1\n'
                          '    while left < right:\n'
                          '        total = nums[left] + nums[right]\n'
                          '        if total == target:\n'
                          '            return (left, right)\n'
                          '        if total < target:\n'
                          '            left += 1\n'
                          '        else:\n'
                          '            right -= 1\n'
                          '    return None\n'
                          '\n'
                          '\n'
                          'def two_sum(nums, target):\n'
                          '    # hashmap of value -> index, O(n) time, O(n) space\n'
                          '    seen = {}\n'
                          '    for index, value in enumerate(nums):\n'
                          '        if target - value in seen:\n'
                          '            return (seen[target - value], index)\n'
                          '        seen[value] = index\n'
                          '    return None\n'
                          '\n'
                          '\n'
                          'def max_window_sum(nums, k):\n'
                          '    # fixed-size sliding window, O(n) time\n'
                          '    window = sum(nums[:k])\n'
                          '    best = window\n'
                          '    for i in range(k, len(nums)):\n'
                          '        window += nums[i] - nums[i - k]\n'
                          '        best = max(best, window)\n'
                          '    return best\n'
                          '\n'
                          '\n'
                          'def longest_unique(text):\n'
                          '    # variable sliding window, O(n) time\n'
                          '    last_seen = {}\n'
                          '    start = 0\n'
                          '    best = 0\n'
                          '    for i, char in enumerate(text):\n'
                          '        if char in last_seen and last_seen[char] >= start:\n'
                          '            start = last_seen[char] + 1\n'
                          '        last_seen[char] = i\n'
                          '        best = max(best, i - start + 1)\n'
                          '    return best\n'
                          '\n'
                          '\n'
                          'def binary_search(nums, target):\n'
                          '    # sorted input, O(log n) time\n'
                          '    low, high = 0, len(nums) - 1\n'
                          '    while low <= high:\n'
                          '        mid = (low + high) // 2\n'
                          '        if nums[mid] == target:\n'
                          '            return mid\n'
                          '        if nums[mid] < target:\n'
                          '            low = mid + 1\n'
                          '        else:\n'
                          '            high = mid - 1\n'
                          '    return -1\n'
                          '\n'
                          '\n'
                          'def balanced(text):\n'
                          '    # stack, O(n) time\n'
                          '    pairs = {")": "(", "]": "[", "}": "{"}\n'
                          '    stack = []\n'
                          '    for char in text:\n'
                          '        if char in "([{":\n'
                          '            stack.append(char)\n'
                          '        elif char in pairs:\n'
                          '            if not stack or stack.pop() != pairs[char]:\n'
                          '                return False\n'
                          '    return not stack\n'
                          '\n'
                          '\n'
                          'def next_greater(nums):\n'
                          '    # monotonic stack, O(n) time\n'
                          '    result = [-1] * len(nums)\n'
                          '    stack = []\n'
                          '    for i, value in enumerate(nums):\n'
                          '        while stack and nums[stack[-1]] < value:\n'
                          '            result[stack.pop()] = value\n'
                          '        stack.append(i)\n'
                          '    return result\n'
                          '\n'
                          '\n'
                          'def count_islands(grid):\n'
                          '    # DFS flood fill, O(rows * cols)\n'
                          '    rows, cols = len(grid), len(grid[0])\n'
                          '\n'
                          '    def sink(r, c):\n'
                          '        if 0 <= r < rows and 0 <= c < cols and grid[r][c] == "1":\n'
                          '            grid[r][c] = "0"\n'
                          '            sink(r + 1, c)\n'
                          '            sink(r - 1, c)\n'
                          '            sink(r, c + 1)\n'
                          '            sink(r, c - 1)\n'
                          '\n'
                          '    islands = 0\n'
                          '    for r in range(rows):\n'
                          '        for c in range(cols):\n'
                          '            if grid[r][c] == "1":\n'
                          '                islands += 1\n'
                          '                sink(r, c)\n'
                          '    return islands\n'
                          '\n'
                          '\n'
                          'def shortest_path(grid, start, goal):\n'
                          '    # BFS on a 0-open / 1-wall grid, O(rows * cols)\n'
                          '    from collections import deque\n'
                          '\n'
                          '    rows, cols = len(grid), len(grid[0])\n'
                          '    queue = deque([(start, 0)])\n'
                          '    seen = {start}\n'
                          '    while queue:\n'
                          '        (r, c), distance = queue.popleft()\n'
                          '        if (r, c) == goal:\n'
                          '            return distance\n'
                          '        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):\n'
                          '            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0 and (nr, '
                          'nc) not in seen:\n'
                          '                seen.add((nr, nc))\n'
                          '                queue.append(((nr, nc), distance + 1))\n'
                          '    return -1\n'
                          '\n'
                          '\n'
                          'def top_k_frequent(nums, k):\n'
                          '    # heap, O(n log k)\n'
                          '    counts = {}\n'
                          '    for value in nums:\n'
                          '        counts[value] = counts.get(value, 0) + 1\n'
                          '    return [value for value, _ in heapq.nlargest(k, counts.items(), key=lambda '
                          'item: item[1])]\n'
                          '\n'
                          '\n'
                          'def subsets(nums):\n'
                          '    # backtracking, O(2^n)\n'
                          '    result = []\n'
                          '    path = []\n'
                          '\n'
                          '    def walk(index):\n'
                          '        if index == len(nums):\n'
                          '            result.append(path[:])\n'
                          '            return\n'
                          '        walk(index + 1)\n'
                          '        path.append(nums[index])\n'
                          '        walk(index + 1)\n'
                          '        path.pop()\n'
                          '\n'
                          '    walk(0)\n'
                          '    return result\n'
                          '\n'
                          '\n'
                          'class Node:\n'
                          '    def __init__(self, value):\n'
                          '        self.value = value\n'
                          '        self.next = None\n'
                          '\n'
                          '\n'
                          'def reverse_list(head):\n'
                          '    # O(n) time, O(1) space\n'
                          '    previous = None\n'
                          '    while head:\n'
                          '        head.next, previous, head = previous, head, head.next\n'
                          '    return previous\n'
                          '\n'
                          '\n'
                          'def has_cycle(head):\n'
                          '    # fast / slow pointers, O(n) time\n'
                          '    slow = fast = head\n'
                          '    while fast and fast.next:\n'
                          '        slow = slow.next\n'
                          '        fast = fast.next.next\n'
                          '        if slow is fast:\n'
                          '            return True\n'
                          '    return False\n'
                          '\n'
                          '\n'
                          'def merge_intervals(intervals):\n'
                          '    # sort + sweep, O(n log n)\n'
                          '    merged = []\n'
                          '    for start, end in sorted(intervals):\n'
                          '        if merged and start <= merged[-1][1]:\n'
                          '            merged[-1][1] = max(merged[-1][1], end)\n'
                          '        else:\n'
                          '            merged.append([start, end])\n'
                          '    return merged\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    assert two_sum_sorted([2, 4, 7, 11], 9) == (0, 2)\n'
                          '    assert two_sum([3, 2, 4], 6) == (1, 2)\n'
                          '    assert max_window_sum([1, 5, 2, 8, 3], 2) == 11\n'
                          '    assert longest_unique("abcabcbb") == 3\n'
                          '    assert binary_search([1, 3, 5, 7], 5) == 2\n'
                          '    assert binary_search([1, 3, 5, 7], 9) == -1\n'
                          '    assert balanced("([]{})") and not balanced("([)]")\n'
                          '    assert next_greater([2, 1, 5, 3]) == [5, 5, -1, -1]\n'
                          '    assert count_islands([["1", "1", "0"], ["0", "1", "0"], ["0", "0", "1"]]) == '
                          '2\n'
                          '    assert shortest_path([[0, 0, 0], [1, 1, 0], [0, 0, 0]], (0, 0), (2, 2)) == 4\n'
                          '    assert top_k_frequent([1, 1, 2, 2, 3], 2) == [1, 2]\n'
                          '    assert len(subsets([1, 2, 3])) == 8\n'
                          '    head = Node(1)\n'
                          '    head.next = Node(2)\n'
                          '    head.next.next = Node(3)\n'
                          '    reversed_head = reverse_list(head)\n'
                          '    assert [reversed_head.value, reversed_head.next.value, '
                          'reversed_head.next.next.value] == [3, 2, 1]\n'
                          '    loop = Node(1)\n'
                          '    loop.next = Node(2)\n'
                          '    loop.next.next = loop\n'
                          '    assert has_cycle(loop)\n'
                          '    assert merge_intervals([[1, 3], [2, 6], [8, 10]]) == [[1, 6], [8, 10]]\n'
                          '    print("All checks passed.")',
                  'note': 'The file is its own test: every pattern has asserts at the bottom, so a silent '
                          'run that ends with All checks passed means all twelve are correct. Practice is '
                          'the point — close the file, open a blank page and retype one pattern at a time. '
                          'In an interview, say the complexity out loud before you code; the one-line '
                          'comment above each function is exactly that.'},
                 {'title': 'SQL interview drills — 13 queries on SQLite, joins to windows',
                  'folder': 'sql-drills/',
                  'file': 'drills.py',
                  'intro': 'A small payroll database built in memory with 13 interview queries: inner and '
                           'left joins, GROUP BY with HAVING, ROW_NUMBER, RANK, LAG, running totals, top-N '
                           'per group, a CTE and an anti-join. Every query is checked against its expected '
                           'rows, so you can rewrite one, rerun, and see instantly whether your version is '
                           'right. No AI, no server, no packages.',
                  'steps': ['No installation: sqlite3 ships inside Python, so drills.py runs offline with no '
                            'venv and no packages.',
                            'Run python drills.py: it creates the sample payroll database in memory and '
                            'checks all 13 queries, printing expected vs actual for any failure.',
                            'Rewrite a query from memory, then rerun. A passing line means your version '
                            'returns exactly the expected rows.',
                            'Interview order worth rehearsing: joins, GROUP BY with HAVING, window '
                            'functions, CTEs, and anti-joins.'],
                  'structure': '└── drills.py',
                  'commands': 'python drills.py',
                  'env': '# no .env — nothing secret in this project',
                  'requirements': '# nothing to install — sqlite3 ships with Python',
                  'code': 'import sqlite3\n'
                          '\n'
                          'SCHEMA = """\n'
                          'CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT);\n'
                          'CREATE TABLE employees (\n'
                          '    id INTEGER PRIMARY KEY,\n'
                          '    name TEXT,\n'
                          '    dept_id INTEGER REFERENCES departments(id),\n'
                          '    salary INTEGER,\n'
                          '    hired_at TEXT\n'
                          ');\n'
                          'INSERT INTO departments VALUES\n'
                          "    (1, 'Engineering'),\n"
                          "    (2, 'Sales'),\n"
                          "    (3, 'Support'),\n"
                          "    (4, 'HR');\n"
                          'INSERT INTO employees VALUES\n'
                          "    (1, 'Asha',  1, 90000, '2023-04-10'),\n"
                          "    (2, 'Ravi',  1, 75000, '2021-08-02'),\n"
                          "    (3, 'Meera', 1, 75000, '2024-01-15'),\n"
                          "    (4, 'Kabir', 2, 60000, '2022-11-20'),\n"
                          "    (5, 'Sana',  2, 65000, '2024-06-01'),\n"
                          "    (6, 'Dev',   3, 45000, '2020-03-05'),\n"
                          "    (7, 'Ira',   3, 50000, '2023-09-12');\n"
                          '"""\n'
                          '\n'
                          'QUERIES = [\n'
                          '    (\n'
                          '        "inner join: employee with department",\n'
                          '        """\n'
                          '        SELECT e.name, d.name\n'
                          '        FROM employees e\n'
                          '        JOIN departments d ON d.id = e.dept_id\n'
                          '        ORDER BY e.name\n'
                          '        """,\n'
                          '        [\n'
                          '            ("Asha", "Engineering"),\n'
                          '            ("Dev", "Support"),\n'
                          '            ("Ira", "Support"),\n'
                          '            ("Kabir", "Sales"),\n'
                          '            ("Meera", "Engineering"),\n'
                          '            ("Ravi", "Engineering"),\n'
                          '            ("Sana", "Sales"),\n'
                          '        ],\n'
                          '    ),\n'
                          '    (\n'
                          '        "left join: headcount per department, empty ones included",\n'
                          '        """\n'
                          '        SELECT d.name, COUNT(e.id)\n'
                          '        FROM departments d\n'
                          '        LEFT JOIN employees e ON e.dept_id = d.id\n'
                          '        GROUP BY d.id\n'
                          '        ORDER BY d.name\n'
                          '        """,\n'
                          '        [("Engineering", 3), ("HR", 0), ("Sales", 2), ("Support", 2)],\n'
                          '    ),\n'
                          '    (\n'
                          '        "group by: average salary per department",\n'
                          '        """\n'
                          '        SELECT d.name, AVG(e.salary)\n'
                          '        FROM departments d\n'
                          '        JOIN employees e ON e.dept_id = d.id\n'
                          '        GROUP BY d.id\n'
                          '        ORDER BY AVG(e.salary) DESC\n'
                          '        """,\n'
                          '        [("Engineering", 80000.0), ("Sales", 62500.0), ("Support", 47500.0)],\n'
                          '    ),\n'
                          '    (\n'
                          '        "having: departments averaging above 60000",\n'
                          '        """\n'
                          '        SELECT d.name, AVG(e.salary)\n'
                          '        FROM departments d\n'
                          '        JOIN employees e ON e.dept_id = d.id\n'
                          '        GROUP BY d.id\n'
                          '        HAVING AVG(e.salary) > 60000\n'
                          '        ORDER BY AVG(e.salary) DESC\n'
                          '        """,\n'
                          '        [("Engineering", 80000.0), ("Sales", 62500.0)],\n'
                          '    ),\n'
                          '    (\n'
                          '        "row_number: highest paid per department",\n'
                          '        """\n'
                          '        SELECT name, dept_id, salary\n'
                          '        FROM (\n'
                          '            SELECT name, dept_id, salary,\n'
                          '                   ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) '
                          'AS rn\n'
                          '            FROM employees\n'
                          '        )\n'
                          '        WHERE rn = 1\n'
                          '        ORDER BY dept_id\n'
                          '        """,\n'
                          '        [("Asha", 1, 90000), ("Sana", 2, 65000), ("Ira", 3, 50000)],\n'
                          '    ),\n'
                          '    (\n'
                          '        "rank: salary rank inside one department, ties share the rank",\n'
                          '        """\n'
                          '        SELECT name, salary, RANK() OVER (ORDER BY salary DESC) AS r\n'
                          '        FROM employees\n'
                          '        WHERE dept_id = 1\n'
                          '        ORDER BY r, name\n'
                          '        """,\n'
                          '        [("Asha", 90000, 1), ("Meera", 75000, 2), ("Ravi", 75000, 2)],\n'
                          '    ),\n'
                          '    (\n'
                          '        "running total: cumulative payroll by hire date",\n'
                          '        """\n'
                          '        SELECT name, hired_at,\n'
                          '               SUM(salary) OVER (ORDER BY hired_at ROWS BETWEEN UNBOUNDED '
                          'PRECEDING AND CURRENT ROW)\n'
                          '        FROM employees\n'
                          '        ORDER BY hired_at\n'
                          '        """,\n'
                          '        [\n'
                          '            ("Dev", "2020-03-05", 45000),\n'
                          '            ("Ravi", "2021-08-02", 120000),\n'
                          '            ("Kabir", "2022-11-20", 180000),\n'
                          '            ("Asha", "2023-04-10", 270000),\n'
                          '            ("Ira", "2023-09-12", 320000),\n'
                          '            ("Meera", "2024-01-15", 395000),\n'
                          '            ("Sana", "2024-06-01", 460000),\n'
                          '        ],\n'
                          '    ),\n'
                          '    (\n'
                          '        "lag: previous hire\'s salary",\n'
                          '        """\n'
                          '        SELECT name, salary, LAG(salary) OVER (ORDER BY hired_at)\n'
                          '        FROM employees\n'
                          '        ORDER BY hired_at\n'
                          '        """,\n'
                          '        [\n'
                          '            ("Dev", 45000, None),\n'
                          '            ("Ravi", 75000, 45000),\n'
                          '            ("Kabir", 60000, 75000),\n'
                          '            ("Asha", 90000, 60000),\n'
                          '            ("Ira", 50000, 90000),\n'
                          '            ("Meera", 75000, 50000),\n'
                          '            ("Sana", 65000, 75000),\n'
                          '        ],\n'
                          '    ),\n'
                          '    (\n'
                          '        "date filter: everyone hired in 2023",\n'
                          '        """\n'
                          '        SELECT name\n'
                          '        FROM employees\n'
                          "        WHERE hired_at >= '2023-01-01' AND hired_at < '2024-01-01'\n"
                          '        ORDER BY hired_at\n'
                          '        """,\n'
                          '        [("Asha",), ("Ira",)],\n'
                          '    ),\n'
                          '    (\n'
                          '        "top-N per group: two best paid people in each department",\n'
                          '        """\n'
                          '        SELECT dept_id, name, salary\n'
                          '        FROM (\n'
                          '            SELECT dept_id, name, salary,\n'
                          '                   ROW_NUMBER() OVER (\n'
                          '                       PARTITION BY dept_id ORDER BY salary DESC, name\n'
                          '                   ) AS rn\n'
                          '            FROM employees\n'
                          '        )\n'
                          '        WHERE rn <= 2\n'
                          '        ORDER BY dept_id, salary DESC, name\n'
                          '        """,\n'
                          '        [\n'
                          '            (1, "Asha", 90000),\n'
                          '            (1, "Meera", 75000),\n'
                          '            (2, "Sana", 65000),\n'
                          '            (2, "Kabir", 60000),\n'
                          '            (3, "Ira", 50000),\n'
                          '            (3, "Dev", 45000),\n'
                          '        ],\n'
                          '    ),\n'
                          '    (\n'
                          '        "CTE: who earns more than their own department average",\n'
                          '        """\n'
                          '        WITH dept_avg AS (\n'
                          '            SELECT dept_id, AVG(salary) AS avg_salary\n'
                          '            FROM employees\n'
                          '            GROUP BY dept_id\n'
                          '        )\n'
                          '        SELECT e.name, e.salary\n'
                          '        FROM employees e\n'
                          '        JOIN dept_avg a ON a.dept_id = e.dept_id\n'
                          '        WHERE e.salary > a.avg_salary\n'
                          '        ORDER BY e.name\n'
                          '        """,\n'
                          '        [("Asha", 90000), ("Ira", 50000), ("Sana", 65000)],\n'
                          '    ),\n'
                          '    (\n'
                          '        "anti-join: departments with nobody in them",\n'
                          '        """\n'
                          '        SELECT d.name\n'
                          '        FROM departments d\n'
                          '        LEFT JOIN employees e ON e.dept_id = d.id\n'
                          '        WHERE e.id IS NULL\n'
                          '        """,\n'
                          '        [("HR",)],\n'
                          '    ),\n'
                          '    (\n'
                          '        "group by: hires per year",\n'
                          '        """\n'
                          "        SELECT strftime('%Y', hired_at) AS year, COUNT(*)\n"
                          '        FROM employees\n'
                          '        GROUP BY year\n'
                          '        ORDER BY year\n'
                          '        """,\n'
                          '        [("2020", 1), ("2021", 1), ("2022", 1), ("2023", 2), ("2024", 2)],\n'
                          '    ),\n'
                          ']\n'
                          '\n'
                          '\n'
                          'def main():\n'
                          '    connection = sqlite3.connect(":memory:")\n'
                          '    connection.executescript(SCHEMA)\n'
                          '\n'
                          '    failures = 0\n'
                          '    for label, sql, expected in QUERIES:\n'
                          '        rows = connection.execute(sql).fetchall()\n'
                          '        if rows == expected:\n'
                          '            print("ok   ", label)\n'
                          '        else:\n'
                          '            failures += 1\n'
                          '            print("FAIL ", label)\n'
                          '            print("   expected:", expected)\n'
                          '            print("   got:     ", rows)\n'
                          '\n'
                          '    if failures:\n'
                          '        raise SystemExit(f"{failures} query(s) need another look.")\n'
                          '    print("All checks passed.")\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    main()',
                  'note': 'Window functions need SQLite 3.25 or newer; the sqlite3 module in Python 3.10 '
                          'ships newer, so nothing to install. If you change the sample data, change the '
                          'expected rows with it — the file passes only when both sides match. Rerunning '
                          'after you rewrite a query from memory is the whole drill.'},
                 {'title': 'HTTP server from raw sockets — no framework, no AI',
                  'folder': 'http-server/',
                  'file': 'server.py',
                  'intro': 'A working HTTP/1.1 server written directly on TCP sockets: one accept loop, one '
                           'route dict, a status line and Content-Length. It fires four requests at itself '
                           'before it ever serves a real page, so the format is proven before you present '
                           'it.',
                  'steps': ['No packages: sockets, threading and the test client all come from the standard '
                            'library, so this runs on any interview machine with Python 3.10 or newer.',
                            'Run python server.py. It starts on a random port, checks 200, 200, 404 and 405 '
                            'against itself, and prints All checks passed.',
                            'python server.py --serve puts it on port 8080 for a browser check. Say the '
                            'order aloud: request line, headers, blank line, body.',
                            'Interview answer: route table plus one thread per connection plus Connection: '
                            'close. That sentence is the design; the code is the proof.'],
                  'structure': '├── server.py\n└── drills.py        (blank file you rewrite it in)',
                  'commands': 'python server.py\n'
                              'python server.py --serve     # then open http://127.0.0.1:8080',
                  'env': '# no .env — nothing secret in this project',
                  'requirements': '# nothing to install — standard library only',
                  'code': 'import socket\n'
                          'import sys\n'
                          'import threading\n'
                          '\n'
                          '\n'
                          'def respond(method, path):\n'
                          '    if method != "GET":\n'
                          '        return 405, "Method Not Allowed"\n'
                          '    routes = {\n'
                          '        "/": "hello from a hand-written server",\n'
                          '        "/health": "ok",\n'
                          '    }\n'
                          '    body = routes.get(path)\n'
                          '    if body is None:\n'
                          '        return 404, "not found"\n'
                          '    return 200, body\n'
                          '\n'
                          '\n'
                          'def handle(connection):\n'
                          '    with connection:\n'
                          '        data = b""\n'
                          '        while b"\\r\\n\\r\\n" not in data:\n'
                          '            block = connection.recv(4096)\n'
                          '            if not block:\n'
                          '                return\n'
                          '            data += block\n'
                          '        parts = data.split(b"\\r\\n", 1)[0].decode("latin-1").split(" ")\n'
                          '        if len(parts) != 3:\n'
                          '            status, body = 400, "bad request"\n'
                          '        else:\n'
                          '            status, body = respond(parts[0], parts[1].split("?")[0])\n'
                          '        payload = body.encode("utf-8")\n'
                          '        head = (\n'
                          '            f"HTTP/1.1 {status}\\r\\n"\n'
                          '            "Content-Type: text/plain; charset=utf-8\\r\\n"\n'
                          '            f"Content-Length: {len(payload)}\\r\\n"\n'
                          '            "Connection: close\\r\\n\\r\\n"\n'
                          '        )\n'
                          '        connection.sendall(head.encode("latin-1") + payload)\n'
                          '\n'
                          '\n'
                          'def start(port=0):\n'
                          '    server = socket.create_server(("127.0.0.1", port))\n'
                          '\n'
                          '    def accept_loop():\n'
                          '        with server:\n'
                          '            while True:\n'
                          '                connection, _ = server.accept()\n'
                          '                threading.Thread(target=handle, args=(connection,), '
                          'daemon=True).start()\n'
                          '\n'
                          '    threading.Thread(target=accept_loop, daemon=True).start()\n'
                          '    return server.getsockname()[1]\n'
                          '\n'
                          '\n'
                          'def request(port, raw):\n'
                          '    with socket.create_connection(("127.0.0.1", port)) as client:\n'
                          '        client.sendall(raw.encode("latin-1"))\n'
                          '        reply = b""\n'
                          '        while True:\n'
                          '            block = client.recv(4096)\n'
                          '            if not block:\n'
                          '                break\n'
                          '            reply += block\n'
                          '        return reply.decode("latin-1")\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    if "--serve" in sys.argv:\n'
                          '        port = start(8080)\n'
                          '        print(f"listening on http://127.0.0.1:{port}")\n'
                          '        threading.Event().wait()\n'
                          '    else:\n'
                          '        port = start()\n'
                          '        assert request(port, "GET /health HTTP/1.1\\r\\nHost: '
                          'local\\r\\n\\r\\n").startswith("HTTP/1.1 200")\n'
                          '        assert "hand-written" in request(port, "GET / HTTP/1.1\\r\\n\\r\\n")\n'
                          '        assert request(port, "GET /missing '
                          'HTTP/1.1\\r\\n\\r\\n").startswith("HTTP/1.1 404")\n'
                          '        assert request(port, "DELETE / '
                          'HTTP/1.1\\r\\n\\r\\n").startswith("HTTP/1.1 405")\n'
                          '        print("All checks passed.")',
                  'note': 'Limits to say before they ask: one request per connection (no keep-alive), no '
                          'chunked bodies, and only GET routes past the method check. Those are the next '
                          'interview questions, and you already know them because the code says so.'},
                 {'title': 'Crash-safe key-value store — append-only log + replay',
                  'folder': 'kv-store/',
                  'file': 'kv.py',
                  'intro': 'A tiny durable store: every write is one JSON line appended to a log and fsynced '
                           'before it is acknowledged; startup replays the log back into memory. A torn last '
                           'line from a crash is skipped instead of killing the process.',
                  'steps': ['No packages, no server: one class and one text file. This is the design behind '
                            'Redis AOF and every simple embedded store.',
                            'Run python kv.py. It writes, deletes, simulates a torn write, reopens the file, '
                            'compacts, and checks every value on the way.',
                            'Interview answer: memory is the fast copy, the log is the truth, replay is '
                            'recovery, compaction keeps the log small.',
                            'Practice: cover the asserts, close the file, and write them again from the '
                            'design instead of the code.'],
                  'structure': '├── kv.py\n└── store.log        (created on first write)',
                  'commands': 'python kv.py',
                  'env': '# no .env — nothing secret in this project',
                  'requirements': '# nothing to install — standard library only',
                  'code': 'import json\n'
                          'import os\n'
                          'import tempfile\n'
                          '\n'
                          '\n'
                          'class Store:\n'
                          '    def __init__(self, path):\n'
                          '        self.path = path\n'
                          '        self.data = {}\n'
                          '        self._replay()\n'
                          '\n'
                          '    def _replay(self):\n'
                          '        try:\n'
                          '            with open(self.path, encoding="utf-8") as log:\n'
                          '                lines = log.read().splitlines()\n'
                          '        except FileNotFoundError:\n'
                          '            return\n'
                          '        for line in lines:\n'
                          '            try:\n'
                          '                record = json.loads(line)\n'
                          '            except json.JSONDecodeError:\n'
                          '                continue  # the last write was torn mid-line, ignore it\n'
                          '            if record["op"] == "set":\n'
                          '                self.data[record["key"]] = record["value"]\n'
                          '            else:\n'
                          '                self.data.pop(record["key"], None)\n'
                          '\n'
                          '    def _append(self, record):\n'
                          '        with open(self.path, "a", encoding="utf-8") as log:\n'
                          '            log.write(json.dumps(record) + "\\n")\n'
                          '            log.flush()\n'
                          '            os.fsync(log.fileno())  # durable before we report success\n'
                          '\n'
                          '    def get(self, key):\n'
                          '        return self.data.get(key)\n'
                          '\n'
                          '    def set(self, key, value):\n'
                          '        self._append({"op": "set", "key": key, "value": value})\n'
                          '        self.data[key] = value\n'
                          '\n'
                          '    def delete(self, key):\n'
                          '        self._append({"op": "del", "key": key})\n'
                          '        self.data.pop(key, None)\n'
                          '\n'
                          '    def compact(self):\n'
                          '        snapshot = self.path + ".tmp"\n'
                          '        with open(snapshot, "w", encoding="utf-8") as out:\n'
                          '            for key, value in self.data.items():\n'
                          '                out.write(json.dumps({"op": "set", "key": key, "value": value}) + '
                          '"\\n")\n'
                          '        os.replace(snapshot, self.path)  # atomic swap, the old log is gone in '
                          'one step\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    with tempfile.TemporaryDirectory() as folder:\n'
                          '        path = os.path.join(folder, "store.log")\n'
                          '        store = Store(path)\n'
                          '        store.set("a", 1)\n'
                          '        store.set("b", 2)\n'
                          '        store.delete("a")\n'
                          '        assert store.get("a") is None and store.get("b") == 2\n'
                          '\n'
                          '        with open(path, "a", encoding="utf-8") as log:\n'
                          '            log.write(\'{"op": "set", "key": "c", "va\')  # simulated crash\n'
                          '\n'
                          '        reopened = Store(path)\n'
                          '        assert reopened.data == {"b": 2}\n'
                          '        reopened.set("c", 3)\n'
                          '        reopened.compact()\n'
                          '        assert Store(path).data == {"b": 2, "c": 3}\n'
                          '        print("All checks passed.")',
                  'note': 'fsync per write is the safe choice and the slow one; batching writes before one '
                          'fsync is the optimisation to mention when they ask about throughput. os.replace '
                          'makes compaction crash-safe because the swap is a single atomic step.'},
                 {'title': 'LRU cache + token-bucket limiter — the two backend classics',
                  'folder': 'limits/',
                  'file': 'limits.py',
                  'intro': 'Two building blocks that appear in almost every backend interview: an O(1) LRU '
                           'cache on OrderedDict, and a token bucket that allows bursts but caps the average '
                           'rate. Both take a clock you can fake, which is what makes them testable.',
                  'steps': ['Standard library only. OrderedDict is the whole trick: no heap and no per-key '
                            'timestamps.',
                            'Run python limits.py. The cache evicts the right key, and the bucket allows a '
                            'burst of 2, refuses the third call, then refills one token per half second at '
                            '2/s.',
                            'Interview answer: LRU is a hash map plus recency order, O(1) get and put; the '
                            'bucket is tokens plus refill rate, O(1) check, no background timer.',
                            'Practice: rewrite allow() from memory. The fake clock lambda is the only test '
                            'line you need to keep.'],
                  'structure': '└── limits.py',
                  'commands': 'python limits.py',
                  'env': '# no .env — nothing secret in this project',
                  'requirements': '# nothing to install — standard library only',
                  'code': 'from collections import OrderedDict\n'
                          '\n'
                          '\n'
                          'class LRU:\n'
                          '    def __init__(self, capacity):\n'
                          '        self.capacity = capacity\n'
                          '        self.items = OrderedDict()\n'
                          '\n'
                          '    def get(self, key):\n'
                          '        if key not in self.items:\n'
                          '            return None\n'
                          '        self.items.move_to_end(key)\n'
                          '        return self.items[key]\n'
                          '\n'
                          '    def put(self, key, value):\n'
                          '        self.items[key] = value\n'
                          '        self.items.move_to_end(key)\n'
                          '        if len(self.items) > self.capacity:\n'
                          '            self.items.popitem(last=False)  # the oldest key leaves\n'
                          '\n'
                          '\n'
                          'class TokenBucket:\n'
                          '    def __init__(self, rate, burst, clock):\n'
                          '        self.rate = rate\n'
                          '        self.capacity = burst\n'
                          '        self.clock = clock\n'
                          '        self.tokens = float(burst)\n'
                          '        self.updated = clock()\n'
                          '\n'
                          '    def allow(self):\n'
                          '        now = self.clock()\n'
                          '        self.tokens = min(self.capacity, self.tokens + (now - self.updated) * '
                          'self.rate)\n'
                          '        self.updated = now\n'
                          '        if self.tokens < 1:\n'
                          '            return False\n'
                          '        self.tokens -= 1\n'
                          '        return True\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    cache = LRU(2)\n'
                          '    cache.put("a", 1)\n'
                          '    cache.put("b", 2)\n'
                          '    assert cache.get("a") == 1\n'
                          '    cache.put("c", 3)  # b was the least recently used\n'
                          '    assert cache.get("b") is None and cache.get("a") == 1 and cache.get("c") == '
                          '3\n'
                          '\n'
                          '    now = [0.0]\n'
                          '    bucket = TokenBucket(rate=2, burst=2, clock=lambda: now[0])\n'
                          '    assert bucket.allow() and bucket.allow()\n'
                          '    assert not bucket.allow()\n'
                          '    now[0] = 0.5  # half a second refills exactly one token\n'
                          '    assert bucket.allow()\n'
                          '    assert not bucket.allow()\n'
                          '    print("All checks passed.")',
                  'note': 'Say the limitation yourself: this limiter is per process, so several workers each '
                          'get their own bucket and the real cap multiplies. At scale the counter moves to '
                          'Redis with an atomic script — that answer is usually the rest of the question.'},
                 {'title': 'Uptime + SSL expiry monitor — SQLite history, plain urllib',
                  'folder': 'monitor/',
                  'file': 'monitor.py',
                  'intro': 'The first tool worth building in any support job: fetch each site, record the '
                           'status in SQLite, and alert when it is down or when the certificate has 15 days '
                           'or less left. Everything is stdlib — urllib, ssl, sqlite3.',
                  'steps': ['No packages. fetch() returns 0 instead of raising, so a dead site becomes data '
                            'instead of a crash.',
                            'Run python monitor.py. It starts a local server, checks it (200, no alert), '
                            'checks with 9 days left (alert), stops the server, checks again (DOWN), and '
                            'verifies three history rows.',
                            'Interview answer: poll, store, compare thresholds, notify. The poller is a loop '
                            'and the thresholds are a pure function.',
                            'The certificate half needs real internet; point cert_days at any https host '
                            'when you have network. The self-check covers everything else.'],
                  'structure': '└── monitor.py',
                  'commands': 'python monitor.py',
                  'env': '# no .env — nothing secret in this project',
                  'requirements': '# nothing to install — standard library only',
                  'code': 'import socket\n'
                          'import sqlite3\n'
                          'import ssl\n'
                          'import threading\n'
                          'import urllib.request\n'
                          'from datetime import datetime, timezone\n'
                          '\n'
                          '\n'
                          'def fetch(url, timeout=5):\n'
                          '    try:\n'
                          '        with urllib.request.urlopen(url, timeout=timeout) as response:\n'
                          '            return response.status\n'
                          '    except Exception:\n'
                          '        return 0\n'
                          '\n'
                          '\n'
                          'def cert_days(host):\n'
                          '    context = ssl.create_default_context()\n'
                          '    with socket.create_connection((host, 443), timeout=5) as raw:\n'
                          '        with context.wrap_socket(raw, server_hostname=host) as tls:\n'
                          '            expires = tls.getpeercert()["notAfter"]\n'
                          '    when = datetime.strptime(expires, "%b %d %H:%M:%S %Y '
                          '%Z").replace(tzinfo=timezone.utc)\n'
                          '    return (when - datetime.now(timezone.utc)).days\n'
                          '\n'
                          '\n'
                          'def alert(status, days):\n'
                          '    if status == 0:\n'
                          '        return "DOWN"\n'
                          '    if days is not None and days <= 15:\n'
                          '        return f"certificate expires in {days} days"\n'
                          '    return None\n'
                          '\n'
                          '\n'
                          'def check(connection, url, days=None):\n'
                          '    status = fetch(url)\n'
                          '    connection.execute(\n'
                          '        "INSERT INTO checks (url, status, days) VALUES (?, ?, ?)",\n'
                          '        (url, status, days),\n'
                          '    )\n'
                          '    connection.commit()\n'
                          '    return alert(status, days)\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    from http.server import BaseHTTPRequestHandler, HTTPServer\n'
                          '\n'
                          '    class Ok(BaseHTTPRequestHandler):\n'
                          '        def do_GET(self):\n'
                          '            self.send_response(200)\n'
                          '            self.end_headers()\n'
                          '\n'
                          '        def log_message(self, *args):\n'
                          '            pass\n'
                          '\n'
                          '    server = HTTPServer(("127.0.0.1", 0), Ok)\n'
                          '    threading.Thread(target=server.serve_forever, daemon=True).start()\n'
                          '    url = f"http://127.0.0.1:{server.server_port}/"\n'
                          '\n'
                          '    connection = sqlite3.connect(":memory:")\n'
                          '    connection.execute("CREATE TABLE checks (url TEXT, status INT, days INT)")\n'
                          '\n'
                          '    assert check(connection, url) is None\n'
                          '    assert check(connection, url, days=9) == "certificate expires in 9 days"\n'
                          '    server.shutdown()\n'
                          '    assert check(connection, url) == "DOWN"\n'
                          '    assert connection.execute("SELECT COUNT(*) FROM checks").fetchone()[0] == 3\n'
                          '    print("All checks passed.")',
                  'note': 'Swap :memory: for monitor.db to keep history, then run the loop from cron or a '
                          'systemd timer. cert_days parses notAfter with strptime, which expects C-locale '
                          'month names — mention that if they ask about failure modes.'},
                 {'title': 'Log triage in one script — errors, IPs, worst hour',
                  'folder': 'log-triage/',
                  'file': 'log_triage.py',
                  'intro': 'Incident time, no chat window, one log file: this script turns nginx lines into '
                           'the numbers you actually read out — request count, error rate, top path, top IP '
                           'and the hour with the most errors.',
                  'steps': ['Standard library: one compiled regex and Counter. Lines that do not match are '
                            'skipped, not fatal.',
                            'Run python log_triage.py. Six real lines plus one noise line go in; the asserts '
                            'pin every reported number.',
                            'Interview answer: parse once into rows, then count. Parsing and aggregation '
                            'stay separate so the numbers are testable without a server.',
                            'Practice: add slowest request or top status code. The shape stays the same.'],
                  'structure': '├── log_triage.py\n'
                               '└── sample.log       (paste real lines here and run triage on the text)',
                  'commands': 'python log_triage.py',
                  'env': '# no .env — nothing secret in this project',
                  'requirements': '# nothing to install — standard library only',
                  'code': 'import re\n'
                          'from collections import Counter\n'
                          '\n'
                          'LINE = re.compile(\n'
                          "    r'(?P<ip>\\d+\\.\\d+\\.\\d+\\.\\d+) \\S+ \\S+ \\[(?P<time>[^\\]]+)\\] '\n"
                          '    r\'"(?P<method>[A-Z]+) (?P<path>\\S+) [^"]*" (?P<status>\\d{3}) '
                          "(?P<size>\\S+)'\n"
                          ')\n'
                          '\n'
                          'SAMPLE = """10.0.0.1 - - [20/Nov/2026:10:01:00 +0530] "GET /pricing HTTP/1.1" 200 '
                          '812\n'
                          '10.0.0.2 - - [20/Nov/2026:10:02:00 +0530] "GET /pricing HTTP/1.1" 200 812\n'
                          '10.0.0.1 - - [20/Nov/2026:10:03:00 +0530] "POST /login HTTP/1.1" 500 102\n'
                          '10.0.0.3 - - [20/Nov/2026:11:04:00 +0530] "GET /missing HTTP/1.1" 404 44\n'
                          '10.0.0.1 - - [20/Nov/2026:11:05:00 +0530] "GET /pricing HTTP/1.1" 200 812\n'
                          '10.0.0.4 - - [20/Nov/2026:11:06:00 +0530] "POST /login HTTP/1.1" 502 90\n'
                          'this line is noise and must be ignored\n'
                          '"""\n'
                          '\n'
                          '\n'
                          'def triage(text):\n'
                          '    rows = [match.groupdict() for match in LINE.finditer(text)]\n'
                          '    errors = [row for row in rows if row["status"][0] in "45"]\n'
                          '    hours = Counter(row["time"].split(":")[1] for row in errors)\n'
                          '    return {\n'
                          '        "requests": len(rows),\n'
                          '        "error_rate": f"{len(errors) * 100 // len(rows)}%",\n'
                          '        "top_path": Counter(row["path"] for row in rows).most_common(1)[0][0],\n'
                          '        "top_ip": Counter(row["ip"] for row in rows).most_common(1)[0][0],\n'
                          '        "worst_hour": hours.most_common(1)[0][0],\n'
                          '    }\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    report = triage(SAMPLE)\n'
                          '    assert report["requests"] == 6\n'
                          '    assert report["error_rate"] == "50%"\n'
                          '    assert report["top_path"] == "/pricing"\n'
                          '    assert report["top_ip"] == "10.0.0.1"\n'
                          '    assert report["worst_hour"] == "11"\n'
                          '    print("All checks passed.")',
                  'note': 'The regex is tied to the combined format; IIS or JSON logs need a different LINE '
                          'pattern, not a different design. For multi-GB files read line by line instead of '
                          '.read() — the aggregation code does not change.'},
                 {'title': 'Incremental backup + restore — hash manifest, changed files only',
                  'folder': 'backup/',
                  'file': 'backup.py',
                  'intro': 'A backup you can explain in three sentences: hash every file, copy only the ones '
                           'whose hash changed since the last manifest, restore by reading the manifest '
                           'back. No tools, no cloud, no AI.',
                  'steps': ['Standard library only: hashlib for the hash, shutil for the copy, a JSON '
                            'manifest for memory between runs.',
                            'Run python backup.py. First run copies two files, second run copies zero, one '
                            'edit copies one, and restore rebuilds the tree byte for byte.',
                            'Interview answer: a content hash beats timestamps, the manifest is the state, '
                            'restore is a plain replay.',
                            'Practice: add a prune step for deleted files and run the asserts again.'],
                  'structure': '├── backup.py\n'
                               '└── source/  backup/  restored/     (the self-check builds these in a temp '
                               'folder)',
                  'commands': 'python backup.py',
                  'env': '# no .env — nothing secret in this project',
                  'requirements': '# nothing to install — standard library only',
                  'code': 'import hashlib\n'
                          'import json\n'
                          'import os\n'
                          'import shutil\n'
                          'import tempfile\n'
                          '\n'
                          '\n'
                          'def digest(path):\n'
                          '    hasher = hashlib.sha256()\n'
                          '    with open(path, "rb") as file:\n'
                          '        for block in iter(lambda: file.read(65536), b""):\n'
                          '            hasher.update(block)\n'
                          '    return hasher.hexdigest()\n'
                          '\n'
                          '\n'
                          'def snapshot(source, target):\n'
                          '    manifest_path = os.path.join(target, "manifest.json")\n'
                          '    try:\n'
                          '        with open(manifest_path, encoding="utf-8") as file:\n'
                          '            manifest = json.load(file)\n'
                          '    except FileNotFoundError:\n'
                          '        manifest = {}\n'
                          '\n'
                          '    copied = 0\n'
                          '    for folder, _, names in os.walk(source):\n'
                          '        for name in names:\n'
                          '            full = os.path.join(folder, name)\n'
                          '            relative = os.path.relpath(full, source)\n'
                          '            stamp = digest(full)\n'
                          '            if manifest.get(relative) == stamp:\n'
                          '                continue  # unchanged since the last run\n'
                          '            destination = os.path.join(target, "files", relative)\n'
                          '            os.makedirs(os.path.dirname(destination), exist_ok=True)\n'
                          '            shutil.copy2(full, destination)\n'
                          '            manifest[relative] = stamp\n'
                          '            copied += 1\n'
                          '\n'
                          '    with open(manifest_path, "w", encoding="utf-8") as file:\n'
                          '        json.dump(manifest, file, indent=1, sort_keys=True)\n'
                          '    return copied\n'
                          '\n'
                          '\n'
                          'def restore(target, destination):\n'
                          '    with open(os.path.join(target, "manifest.json"), encoding="utf-8") as file:\n'
                          '        manifest = json.load(file)\n'
                          '    for relative in manifest:\n'
                          '        copy_to = os.path.join(destination, relative)\n'
                          '        os.makedirs(os.path.dirname(copy_to) or destination, exist_ok=True)\n'
                          '        shutil.copy2(os.path.join(target, "files", relative), copy_to)\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    with tempfile.TemporaryDirectory() as folder:\n'
                          '        source = os.path.join(folder, "site")\n'
                          '        target = os.path.join(folder, "backup")\n'
                          '        os.makedirs(os.path.join(source, "css"))\n'
                          '\n'
                          '        with open(os.path.join(source, "index.html"), "w") as file:\n'
                          '            file.write("<h1>v1</h1>")\n'
                          '        with open(os.path.join(source, "css", "app.css"), "w") as file:\n'
                          '            file.write("body { color: red }")\n'
                          '\n'
                          '        assert snapshot(source, target) == 2\n'
                          '        assert snapshot(source, target) == 0  # nothing changed, nothing copied\n'
                          '\n'
                          '        with open(os.path.join(source, "index.html"), "w") as file:\n'
                          '            file.write("<h1>v2</h1>")\n'
                          '        assert snapshot(source, target) == 1  # only the edited file moved\n'
                          '\n'
                          '        restored = os.path.join(folder, "restored")\n'
                          '        restore(target, restored)\n'
                          '        with open(os.path.join(restored, "index.html")) as file:\n'
                          '            assert file.read() == "<h1>v2</h1>"\n'
                          '        assert os.path.exists(os.path.join(restored, "css", "app.css"))\n'
                          '    print("All checks passed.")',
                  'note': 'Restore works only while manifest.json and files/ stay together, so ship them as '
                          'one folder. Deleted source files are not removed from the backup; that needs an '
                          'explicit prune step, which is the safe default.'},
                 {'title': 'Website change watcher — fingerprint + SQLite',
                  'folder': 'page-watch/',
                  'file': 'watch.py',
                  'intro': 'Watch a page that matters (results, prices, stock) without any AI: download it, '
                           'hash the text, compare with the last hash in SQLite, and report new, changed or '
                           'same. Swapping the notifier is a few lines.',
                  'steps': ['Standard library: urllib to fetch, hashlib to fingerprint, sqlite3 to remember. '
                            'The fetcher is a parameter, so the test never touches the network.',
                            'Run python watch.py. First run is new, second is same, an edited page is '
                            'changed.',
                            'Interview answer: polling plus a content hash plus last-seen state, and notify '
                            'only on a transition.',
                            'Practice: pass the real download function instead of the fake one and try it on '
                            'a page you control first.'],
                  'structure': '└── watch.py',
                  'commands': 'python watch.py',
                  'env': '# no .env — nothing secret in this project',
                  'requirements': '# nothing to install — standard library only',
                  'code': 'import hashlib\n'
                          'import sqlite3\n'
                          'import urllib.request\n'
                          '\n'
                          '\n'
                          'def download(url, timeout=10):\n'
                          '    with urllib.request.urlopen(url, timeout=timeout) as response:\n'
                          '        return response.read().decode("utf-8", "replace")\n'
                          '\n'
                          '\n'
                          'def fingerprint(text):\n'
                          '    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]\n'
                          '\n'
                          '\n'
                          'def watch(connection, url, fetcher=download):\n'
                          '    stamp = fingerprint(fetcher(url))\n'
                          '    row = connection.execute("SELECT stamp FROM pages WHERE url = ?", '
                          '(url,)).fetchone()\n'
                          '    if row is None:\n'
                          '        connection.execute("INSERT INTO pages (url, stamp) VALUES (?, ?)", (url, '
                          'stamp))\n'
                          '        result = "new"\n'
                          '    elif row[0] != stamp:\n'
                          '        connection.execute("UPDATE pages SET stamp = ? WHERE url = ?", (stamp, '
                          'url))\n'
                          '        result = "changed"\n'
                          '    else:\n'
                          '        result = "same"\n'
                          '    connection.commit()\n'
                          '    return result\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    page = ["results: pending"]\n'
                          '\n'
                          '    def fake_fetch(url):\n'
                          '        return page[0]\n'
                          '\n'
                          '    connection = sqlite3.connect(":memory:")\n'
                          '    connection.execute("CREATE TABLE pages (url TEXT PRIMARY KEY, stamp TEXT)")\n'
                          '    url = "https://example.com/results"\n'
                          '\n'
                          '    assert watch(connection, url, fake_fetch) == "new"\n'
                          '    assert watch(connection, url, fake_fetch) == "same"\n'
                          '    page[0] = "results: PASSED"\n'
                          '    assert watch(connection, url, fake_fetch) == "changed"\n'
                          '    print("All checks passed.")',
                  'note': 'Hashing the whole page catches any change, including ads and timestamps; hash the '
                          'section that matters when that gets noisy. Polling every minute is fine for a '
                          'handful of pages — at hundreds, ask about site rate limits.'},
                 {'title': 'Offline encrypted vault — PBKDF2 + Fernet, one file',
                  'folder': 'vault/',
                  'file': 'vault.py',
                  'intro': 'A notes file that is useless without the password: random salt, PBKDF2 key '
                           'derivation, Fernet encryption, and a wrong password fails instead of returning '
                           'garbage. Personal or shop use, fully offline.',
                  'steps': ['One package: pip install cryptography. Everything else is stdlib. Never '
                            'hand-roll crypto in an interview — say why.',
                            'Run python vault.py. It saves notes, proves the plaintext is not in the file, '
                            'loads them back, and confirms a wrong password raises instead of opening.',
                            'Interview answer: salt per file, slow KDF against guessing, authenticated '
                            'encryption so tampering is detected.',
                            'Practice: add a command that decrypts and prints only the keys. The crypto '
                            'stays untouched.'],
                  'structure': '├── vault.py\n└── notes.vault      (salt + encrypted payload, binary)',
                  'commands': 'pip install cryptography\npython vault.py',
                  'env': '# no .env — the password is typed at run time, never stored',
                  'requirements': 'cryptography',
                  'code': 'import base64\n'
                          'import json\n'
                          'import os\n'
                          '\n'
                          'from cryptography.fernet import Fernet, InvalidToken\n'
                          'from cryptography.hazmat.primitives import hashes\n'
                          'from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC\n'
                          '\n'
                          '\n'
                          'def derive(password, salt):\n'
                          '    kdf = PBKDF2HMAC(\n'
                          '        algorithm=hashes.SHA256(),\n'
                          '        length=32,\n'
                          '        salt=salt,\n'
                          '        iterations=390000,\n'
                          '    )\n'
                          '    return base64.urlsafe_b64encode(kdf.derive(password.encode("utf-8")))\n'
                          '\n'
                          '\n'
                          'def save(path, password, notes):\n'
                          '    salt = os.urandom(16)\n'
                          '    token = Fernet(derive(password, '
                          'salt)).encrypt(json.dumps(notes).encode("utf-8"))\n'
                          '    with open(path, "wb") as file:\n'
                          '        file.write(salt + token)\n'
                          '\n'
                          '\n'
                          'def load(path, password):\n'
                          '    with open(path, "rb") as file:\n'
                          '        blob = file.read()\n'
                          '    plain = Fernet(derive(password, blob[:16])).decrypt(blob[16:])\n'
                          '    return json.loads(plain)\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    import tempfile\n'
                          '\n'
                          '    with tempfile.TemporaryDirectory() as folder:\n'
                          '        path = os.path.join(folder, "notes.vault")\n'
                          '        notes = {"wifi": "shop-guest-2026", "pin": "4021"}\n'
                          '\n'
                          '        save(path, "correct horse battery", notes)\n'
                          '        with open(path, "rb") as file:\n'
                          '            assert b"shop-guest" not in file.read()  # plaintext never reaches '
                          'the file\n'
                          '\n'
                          '        assert load(path, "correct horse battery") == notes\n'
                          '        try:\n'
                          '            load(path, "wrong password")\n'
                          '            raise AssertionError("wrong password must not open the vault")\n'
                          '        except InvalidToken:\n'
                          '            pass\n'
                          '    print("All checks passed.")',
                  'note': 'This is single-user, single-file crypto with a password you choose: lose the '
                          'password and the data is gone, with no recovery. For team secrets use a real '
                          'secret manager — saying that in an interview shows judgement.'},
                 {'title': 'Shop billing core — SQLite, money in paise',
                  'folder': 'shop-billing/',
                  'file': 'billing.py',
                  'intro': 'The offline billing engine for a local shop: items, bills and lines in SQLite, '
                           'totals computed in integer paise so nothing drifts, and a receipt built with one '
                           'join. The core is testable; a Tkinter screen goes on top later.',
                  'steps': ['Standard library: sqlite3 only, and money is stored as integer paise — never '
                            'floats.',
                            'Run python billing.py. Two items, a two-chai-plus-samosa bill, the exact '
                            'receipt text and the line count are all asserted.',
                            'Interview answer: copy the price onto the line at billing time, keep totals in '
                            'integers, build the receipt with a join.',
                            'Practice: add a day-total query with its own assert. The schema stays as it '
                            'is.'],
                  'structure': '├── billing.py\n└── shop.db          (swap :memory: for this to keep data)',
                  'commands': 'python billing.py',
                  'env': '# no .env — nothing secret in this project',
                  'requirements': '# nothing to install — standard library only',
                  'code': 'import sqlite3\n'
                          '\n'
                          'SCHEMA = """\n'
                          'CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL, paise INTEGER NOT '
                          'NULL);\n'
                          'CREATE TABLE bills (id INTEGER PRIMARY KEY, created TEXT NOT NULL DEFAULT '
                          'CURRENT_TIMESTAMP);\n'
                          'CREATE TABLE lines (\n'
                          '    bill_id INTEGER NOT NULL,\n'
                          '    item_id INTEGER NOT NULL,\n'
                          '    qty INTEGER NOT NULL,\n'
                          '    paise INTEGER NOT NULL\n'
                          ');\n'
                          '"""\n'
                          '\n'
                          '\n'
                          'def add_item(connection, name, rupees):\n'
                          '    # money lives in paise (integers) so totals never drift\n'
                          '    cursor = connection.execute(\n'
                          '        "INSERT INTO items (name, paise) VALUES (?, ?)",\n'
                          '        (name, round(rupees * 100)),\n'
                          '    )\n'
                          '    connection.commit()\n'
                          '    return cursor.lastrowid\n'
                          '\n'
                          '\n'
                          'def new_bill(connection, cart):\n'
                          '    bill_id = connection.execute("INSERT INTO bills DEFAULT VALUES").lastrowid\n'
                          '    total = 0\n'
                          '    for item_id, qty in cart:\n'
                          '        price = connection.execute("SELECT paise FROM items WHERE id = ?", '
                          '(item_id,)).fetchone()[0]\n'
                          '        paise = price * qty\n'
                          '        total += paise\n'
                          '        connection.execute(\n'
                          '            "INSERT INTO lines (bill_id, item_id, qty, paise) VALUES (?, ?, ?, '
                          '?)",\n'
                          '            (bill_id, item_id, qty, paise),\n'
                          '        )\n'
                          '    connection.commit()\n'
                          '    return bill_id, total\n'
                          '\n'
                          '\n'
                          'def receipt(connection, bill_id):\n'
                          '    rows = connection.execute(\n'
                          '        """\n'
                          '        SELECT i.name, l.qty, l.paise\n'
                          '        FROM lines l\n'
                          '        JOIN items i ON i.id = l.item_id\n'
                          '        WHERE l.bill_id = ?\n'
                          '        ORDER BY i.name\n'
                          '        """,\n'
                          '        (bill_id,),\n'
                          '    ).fetchall()\n'
                          '    text = [f"{name} x{qty}  {paise / 100:.2f}" for name, qty, paise in rows]\n'
                          '    text.append(f"TOTAL  {sum(paise for _, _, paise in rows) / 100:.2f}")\n'
                          '    return "\\n".join(text)\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    connection = sqlite3.connect(":memory:")\n'
                          '    connection.executescript(SCHEMA)\n'
                          '\n'
                          '    chai = add_item(connection, "chai", 12.50)\n'
                          '    samosa = add_item(connection, "samosa", 15)\n'
                          '\n'
                          '    bill_id, total = new_bill(connection, [(chai, 2), (samosa, 1)])\n'
                          '    assert total == 4000  # 4 rupees and 0 paise, kept as an integer\n'
                          '\n'
                          '    assert receipt(connection, bill_id) == "chai x2  25.00\\nsamosa x1  '
                          '15.00\\nTOTAL  40.00"\n'
                          '    lines = connection.execute("SELECT COUNT(*) FROM lines WHERE bill_id = ?", '
                          '(bill_id,)).fetchone()[0]\n'
                          '    assert lines == 2\n'
                          '    print("All checks passed.")',
                  'note': 'Paise-as-integers is the habit that survives every refactor; the two-decimal '
                          'format is presentation only. No stock tracking and no discounts yet — those are '
                          'separate tables, not changes to this core.'},
                 {'title': 'LLM API with stdlib only — key given, no SDK, no chat UI',
                  'folder': 'llm-stdlib/',
                  'file': 'chat.py',
                  'intro': 'The exact interview case: they hand you an API key and nothing else. Build the '
                           'call yourself — JSON body, Bearer header, timeout, retry with backoff on 429 and '
                           '5xx — and test it against a fake server on localhost.',
                  'steps': ['Standard library: urllib.request and json. No SDK, no framework, no chat '
                            'window.',
                            'Run python chat.py. A local fake API records the Authorization header and body, '
                            'returns a canned answer, and the asserts check both sides.',
                            'Interview answer: one POST, three failure behaviours (timeout, 429/5xx retry, '
                            'everything else raises), and the key only on the server.',
                            'Practice: point host at the real API with the key in an environment variable. '
                            'The function signature does not change.'],
                  'structure': '├── chat.py\n└── reply.txt        (nothing yet — print or pipe the answer)',
                  'commands': 'python chat.py',
                  'env': 'GROQ_API_KEY=gsk_...        # server side only, never in frontend code',
                  'requirements': '# nothing to install — standard library only',
                  'code': 'import json\n'
                          'import time\n'
                          'import urllib.error\n'
                          'import urllib.request\n'
                          '\n'
                          '\n'
                          'def chat(messages, api_key, host="https://api.groq.com", '
                          'model="llama-3.3-70b-versatile", timeout=30):\n'
                          '    body = json.dumps({"model": model, "messages": messages}).encode("utf-8")\n'
                          '    url = f"{host}/openai/v1/chat/completions"\n'
                          '\n'
                          '    for attempt in range(3):\n'
                          '        request = urllib.request.Request(\n'
                          '            url,\n'
                          '            data=body,\n'
                          '            headers={\n'
                          '                "Authorization": f"Bearer {api_key}",\n'
                          '                "Content-Type": "application/json",\n'
                          '            },\n'
                          '        )\n'
                          '        try:\n'
                          '            with urllib.request.urlopen(request, timeout=timeout) as response:\n'
                          '                return json.load(response)["choices"][0]["message"]["content"]\n'
                          '        except urllib.error.HTTPError as error:\n'
                          '            if error.code in (429, 500, 502, 503) and attempt < 2:\n'
                          '                time.sleep(2 ** attempt)  # back off, then retry\n'
                          '                continue\n'
                          '            raise\n'
                          '\n'
                          '\n'
                          'if __name__ == "__main__":\n'
                          '    import threading\n'
                          '    from http.server import BaseHTTPRequestHandler, HTTPServer\n'
                          '\n'
                          '    seen = {}\n'
                          '\n'
                          '    class FakeAPI(BaseHTTPRequestHandler):\n'
                          '        def do_POST(self):\n'
                          '            length = int(self.headers["Content-Length"])\n'
                          '            seen["body"] = json.loads(self.rfile.read(length))\n'
                          '            seen["auth"] = self.headers["Authorization"]\n'
                          '            payload = json.dumps(\n'
                          '                {"choices": [{"message": {"content": "hi from fake"}}]}\n'
                          '            ).encode("utf-8")\n'
                          '            self.send_response(200)\n'
                          '            self.send_header("Content-Type", "application/json")\n'
                          '            self.send_header("Content-Length", str(len(payload)))\n'
                          '            self.end_headers()\n'
                          '            self.wfile.write(payload)\n'
                          '\n'
                          '        def log_message(self, *args):\n'
                          '            pass\n'
                          '\n'
                          '    server = HTTPServer(("127.0.0.1", 0), FakeAPI)\n'
                          '    threading.Thread(target=server.serve_forever, daemon=True).start()\n'
                          '\n'
                          '    reply = chat(\n'
                          '        [{"role": "user", "content": "hello"}],\n'
                          '        api_key="test-key",\n'
                          '        host=f"http://127.0.0.1:{server.server_port}",\n'
                          '    )\n'
                          '    assert reply == "hi from fake"\n'
                          '    assert seen["auth"] == "Bearer test-key"\n'
                          '    assert seen["body"]["messages"][0]["content"] == "hello"\n'
                          '    print("All checks passed.")',
                  'note': 'The key must never reach browser code: this file stays on the server and the '
                          'frontend talks to your endpoint. Retries cover only 429/500/502/503; a 401 means '
                          'the key is wrong and retrying would hide that. The two-second backoff cap keeps '
                          'one request from hanging a page.'}]}
