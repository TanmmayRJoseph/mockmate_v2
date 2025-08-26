# MockMate

A cutting-edge application that simulates a realistic, voice-based mock interview with an AI agent. This project is designed to help users practice their technical and communication skills in a comfortable, pressure-free environment.

## ✨ Features

- **Realistic Interview Simulation**: Engage in a natural, voice-based conversation with an AI interviewer.
- **Dynamic Questioning**: The AI asks a mix of technical and communication questions and can adjust the length of the interview based on user preference.
- **Real-time Video Feed**: A familiar video call interface displays the user's webcam feed.
- **Automatic Transcription**: Captures the entire conversation, including the AI's questions and the user's answers.
- **Session Persistence**: Transcripts are saved to a backend for later review and analysis.

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (with App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [TailwindCSS](https://tailwindcss.com/)
- **AI Voice Agent**: [Vapi SDK](https://vapi.ai/)
- **API Communication**: [Axios](https://axios-http.com/)
- **User Feedback**: Toast Notifications

## 🚀 Installation & Setup

Follow these steps to get the project up and running on your local machine.

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/TanmmayRJoseph/mockmate_v2.git
    cd mockmate_v2
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env.local` file in the root directory and add your Vapi SDK public key.
    ```env
    NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_vapi_public_key_here
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## Usage

1.  **Start an Interview**: Navigate to `/interview/:id`, where `:id` is the unique identifier for the interview session.
2.  **Interact with the AI**: The voice-based AI agent will start the interview, asking a minimum of five questions.
3.  **Complete the Interview**: Once the interview is finished, the session concludes automatically.
4.  **Transcript Saving**: The complete transcript of your interview is automatically sent to the backend and saved.

## API Endpoints

The following endpoint is used to store the interview session data.

-   `POST /api/sessions/complete/:id`

    Saves the transcript of a completed interview. The request body should contain the transcript data.

### Example Transcript JSON

Here is an example of the JSON structure for a transcript sent to the API:

```json
{
  "transcript": [
    {
      "question": "Can you explain the difference between SQL and NoSQL databases?",
      "answer": "SQL databases are relational and structured, while NoSQL databases are more flexible and unstructured."
    },
    {
      "question": "What is the role of a primary key in a database?",
      "answer": "A primary key is a unique identifier for each record in a table."
    }
  ]
}
```

## 🗺️ Roadmap / Future Improvements

- [ ] Implement user authentication to manage interview history.
- [ ] Develop a dashboard to review past interview transcripts and feedback.
- [ ] Add AI-powered feedback on user answers.
- [ ] Allow users to select specific topics or roles for the interview (e.g., "Frontend Developer", "Product Manager").

## 🤝 Contributing

Contributions are welcome! If you have ideas for improvements or want to fix a bug, please feel free to open an issue or submit a pull request.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for more details.