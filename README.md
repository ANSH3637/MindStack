Website Demo link:

https://drive.google.com/file/d/1ey7HwOXqp7LAN12-BI2wkMhrcq5DZHcg/view?usp=sharing

Directory structure:

ansh3637-mindstack/

    ├── backend/
    │   ├── index.js
    │   ├── package.json
    │   ├── .env.example
    │   └── src/
    │       ├── config/
    │       │   ├── db.js
    │       │   └── redis.js
    │       ├── controllers/
    │       │   ├── solveDoubt.js
    │       │   ├── userAuthent.js
    │       │   ├── userProblem.js
    │       │   ├── userSubmission.js
    │       │   └── videoSection.js
    │       ├── middleware/
    │       │   ├── adminMiddleware.js
    │       │   └── userMiddleware.js
    │       ├── models/
    │       │   ├── problem.js
    │       │   ├── solutionVideo.js
    │       │   ├── submission.js
    │       │   └── user.js
    │       ├── routes/
    │       │   ├── aiChatting.js
    │       │   ├── problemCreator.js
    │       │   ├── submit.js
    │       │   ├── userAuth.js
    │       │   └── videoCreator.js
    │       └── utils/
    │           ├── problemUtility.js
    │           └── validator.js
    └── frontend/
        ├── README.md
        ├── eslint.config.js
        ├── index.html
        ├── package.json
        ├── vite.config.js
        ├── .gitignore
        ├── public/
        └── src/
            ├── App.css
            ├── App.jsx
            ├── authSlice.js
            ├── index.css
            ├── main.jsx
            ├── assets/
            ├── components/
            │   ├── AdminDelete.jsx
            │   ├── AdminEdit.jsx
            │   ├── AdminPanel.jsx
            │   ├── AdminUpdate.jsx
            │   ├── AdminUpload.jsx
            │   ├── AdminVideo.jsx
            │   ├── ChatAi.jsx
            │   ├── Editorial.jsx
            │   └── SubmissionHistory.jsx
            ├── pages/
            │   ├── Admin.jsx
            │   ├── Homepage.jsx
            │   ├── Login.jsx
            │   ├── ProblemPage.jsx
            │   └── Signup.jsx
            ├── store/
            │   └── store.js
            └── utils/
                └── axiosClient.js


mindStack 🧠💻

mindStack is a full-stack competitive programming platform designed to help developers master Data Structures and Algorithms. It allows users to solve coding problems in C++, Java, and JavaScript with real-time compilation, test case validation, and AI-powered assistance.

🚀 Features

Multi-Language Support: Run code in C++, Java, and JavaScript.

Real-time Compilation: Powered by the Judge0 API for fast and accurate code execution.

AI Tutor: Integrated with Google Gemini to provide hints, optimize code, and explain complexity without giving away the answer.

Admin Dashboard: Complete interface for creating, updating, and managing coding problems.

Submission History: Track runtime, memory usage, and pass/fail status of previous submissions.

Filtering System: Filter problems by difficulty (Easy, Medium, Hard), tags, and status.

🛠️ Tech Stack
Frontend

React.js (Vite)

Redux Toolkit (State Management)

Tailwind CSS (Styling)

Monaco Editor (VS Code-like editing experience)

React Hook Form & Zod (Form validation)

Backend

Node.js & Express.js

MongoDB & Mongoose (Database)

Redis (Caching)

Judge0 API (Code Compilation)

Google Gemini API (AI Chat)

🔧 Installation & Setup

This project uses a monorepo structure. Ensure you have Node.js and MongoDB installed.

1. Clone the Repository

code

git clone https://github.com/yourusername/MindStack.git

cd mindStack

3. Backend Setup
   
cd backend

npm install

Create a .env file in the backend directory:

PORT=

DB_CONNECT_STRING=""

JWT_KEY=""

REDIS_PASS =""

REDIS_HOST=''

REDIS_PORT=

JUDGE0_KEY=""

GEMINI_KEY=""

CLOUDINARY_CLOUD_NAME=""

CLOUDINARY_API_KEY=

CLOUDINARY_API_SECRET=""

Start the server:

code

node index.js

3. Frontend Setup

Open a new terminal:

code

cd frontend

npm install

Create a .env file in the frontend directory:

code

VITE_API_URL=http://localhost:3000

Start the client:

code

npm run dev

📚 Technical Deep Dive: The Compiler Bridge

Building a LeetCode clone involves bridging the gap between a user's high-level logic and a raw compiler (Judge0). Below is a detailed explanation of the challenges faced during development and the standards established for this project.

1. What is happening behind the scenes?

Judge0 is "Dumb".
When you use LeetCode, they perform a lot of "magic" for you—wrapping code, handling imports, and parsing inputs invisibly. Judge0 does none of that. It is a raw environment.

It receives a string of text (your code).

It receives a string of text (your input/stdin).

It tries to compile the code.

It feeds the input to the code.

It compares the exact text output (stdout) with the expected output.

If anything is missing (a library, a semicolon, a newline handling), it fails.

2. Troubleshooting Common Errors
Error A: "Vector not understood" (C++)

The Reality: You wrote vector<int> v;.

The Problem: In raw C++, vector doesn't exist until you write #include <vector> and using namespace std;.

The Fix: The backend must prepend these headers to the user's code before sending it to Judge0, OR the full code including headers must be provided in the "Start Code".

Error B: Input [2,4,3,5] fails

The Reality: You entered [2,4,3,5] as test case input.

The Problem:

C++: cin >> n expects a number. It sees [ and crashes or reads garbage. Reading [2,4...] in C++ requires writing a complex parser function.

JS: You have to manually strip [ and ].

The Fix: Don't use JSON format for Inputs. Use Competitive Programming Format (Space separated).

Bad Input: [2, 4, 3, 5]

Good Input: 4 2 4 3 5 (First number is array length, followed by elements).

Error C: JavaScript fails on "One Extra Space"

The Reality: Input was "1000 400" (Two spaces).

The Problem: The code used was input.split(" ").

"1000 400".split(" ") → ["1000", "400"] (Works)

"1000 400".split(" ") → ["1000", "", "400"] (Fails because of the empty string).

The Fix: Always split by Regex: .split(/\s+/). This handles ANY amount of whitespace (tabs, newlines, multiple spaces).

3. The "Golden Rules" for Creating Problems

When creating a problem in the Admin panel, follow these rules to ensure Reference Solutions pass:

Rule #1: Simplify Your Inputs (Standard IO)

Do not use [1,2,3] or {"id": 1} unless you want to write complex parsers. Use Space Separated Values.

If input is an Array:

Input: 5 10 20 30 40 50

Meaning: Length is 5, elements are 10, 20...

Why? In C++, you can simply do:

code

C++

int n; cin >> n;

vector<int> arr(n);

for(int i=0; i<n; i++) cin >> arr[i];

If input is Two Numbers:

Input: 10 20

Why? Easy to parse in all languages.

Rule #2: Handle Output Formatting Strictly

Judge0 compares strings exactly.

Expected Output: 600

Your Code Output: 600\n (console.log adds a newline).

Result: Wrong Answer.

Fix: The backend (problemUtility.js) must .trim() the output coming back from Judge0 before comparing it.

Rule #3: The "Driver Code" Strategy

You have two choices for your platform:

Option A: "LeetCode Style" (User writes only the function). You define Hidden Driver Code to read inputs and call the function.

Option B: "CodeChef/Hackerrank Style" (Used in mindStack). User writes Everything: Imports, main function, input reading, output printing. If you choose this, Reference Solutions must be complete runnable programs.

4. Checklist for "Create Problem" Form

When filling out the Admin form, use this standard pattern:

Visible/Hidden Test Cases:

Input: 3 6 (Not [3, 6])

Output: -3 (Just the raw result)

JavaScript Reference Solution:

code

JavaScript

const fs = require("fs");

// ALWAYS use this to read input. Handles newlines and multi-spaces safely.

const input = fs.readFileSync(0, "utf-8").trim().split(/\s+/);

// Parse your variables

const a = parseInt(input[0]);

const b = parseInt(input[1]);

console.log(a - b);

C++ Reference Solution:

code

C++

#include <iostream>

#include <vector>

#include <algorithm>

// Always include these

using namespace std;

int main() {

    int a, b;
    
    if (cin >> a >> b) {
    
        cout << a - b;
    
    }
    return 0;

}

Java Reference Solution:

code

Java

import java.util.Scanner;

public class Main {
   
    public static void main(String[] args) {
    
        Scanner sc = new Scanner(System.in);
        
        if(sc.hasNextInt()) {
        
            int a = sc.nextInt();
            
            int b = sc.nextInt();
            
            System.out.println(a - b);
        
        }
    
    }

}
