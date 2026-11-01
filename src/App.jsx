
import { useState, useEffect } from "react";
import "./App.css";

function generateCaptcha() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function App() {
  const [captcha, setCaptcha] = useState(generateCaptcha);
  const [captchaInput, setCaptchaInput] = useState("");
  const [verified, setVerified] = useState(false);
  const [message, setMessage] = useState("");

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem("expenses");
    return saved ? JSON.parse(saved) : [];
  });

  const [editIndex, setEditIndex] = useState(null);
  const [voiceMessage, setVoiceMessage] = useState("");
  const [isListening, setIsListening] = useState(false);

  // Save expenses
  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  // CAPTCHA verification
  const verifyCaptcha = () => {
    if (captchaInput.trim().toUpperCase() === captcha) {
      setVerified(true);
      setMessage("");
    } else {
      setMessage("Incorrect CAPTCHA. Try again.");
      setCaptcha(generateCaptcha());
      setCaptchaInput("");
    }
  };

  // Add expense
  const addExpense = (name = title, price = amount) => {
    if (!name.trim() || !price || Number(price) <= 0) {
      setVoiceMessage("Enter a valid name and amount.");
      return;
    }

    setExpenses([...expenses, {
      name: name.trim(),
      Amount: Number(price)
    }]);

    setTitle("");
    setAmount("");
    setVoiceMessage("Expense added successfully!");
  };

  // Edit expense
  const editExpense = (index) => {
    setTitle(expenses[index].name);
    setAmount(String(expenses[index].Amount));
    setEditIndex(index);
  };

  // Update expense
  const updateExpense = () => {
    if (!title.trim() || !amount || Number(amount) <= 0) {
      setVoiceMessage("Enter a valid name and amount.");
      return;
    }

    setExpenses(expenses.map((item, index) =>
      index === editIndex
        ? { name: title.trim(), Amount: Number(amount) }
        : item
    ));

    setTitle("");
    setAmount("");
    setEditIndex(null);
    setVoiceMessage("Expense updated successfully!");
  };

  // Delete expense
  const deleteExpense = (index) => {
    setExpenses(expenses.filter((_, i) => i !== index));
    setVoiceMessage("Expense deleted successfully!");
  };

  // Voice control
  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceMessage("Voice recognition is not supported. Try Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onerror = () => {
      setVoiceMessage("Voice recognition failed. Try again.");
    };

    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript
        .toLowerCase().trim();

      const addMatch = command.match(
        /^add expense (.+?) (\d+(?:\.\d+)?)$/
      );

      const deleteMatch = command.match(
        /^delete expense (.+)$/
      );

      if (addMatch) {
        addExpense(addMatch[1], addMatch[2]);
      } else if (deleteMatch) {
        const index = expenses.findIndex(
          item => item.name.toLowerCase() === deleteMatch[1].trim()
        );

        if (index !== -1) {
          deleteExpense(index);
        } else {
          setVoiceMessage("Expense not found.");
        }
      } else {
        setVoiceMessage("Command not recognized. Try again.");
      }
    };

    try {
      recognition.start();
    } catch {
      setVoiceMessage("Please try again.");
    }
  };

  // Calculate total
  const total = expenses.reduce(
    (sum, item) => sum + Number(item.Amount), 0
  );

  // CAPTCHA screen
  if (!verified) {
    return (
      <div className="container">
        <h1>Security Verification</h1>
        <p>Enter the CAPTCHA to continue.</p>

        <div className="captcha-box">{captcha}</div>

        <input
          type="text"
          placeholder="Enter CAPTCHA"
          value={captchaInput}
          onChange={(e) => setCaptchaInput(e.target.value)}
        />

        <button onClick={verifyCaptcha}>Verify CAPTCHA</button>

        <button onClick={() => {
          setCaptcha(generateCaptcha());
          setCaptchaInput("");
          setMessage("");
        }}>
          Refresh CAPTCHA
        </button>

        {message && <p className="error">{message}</p>}
      </div>
    );
  }

  // Expense Tracker
  return (
    <div className="container">
      <h1>Expense Tracker</h1>

      <h2>{editIndex !== null ? "Edit Expense" : "Add Expense"}</h2>

      <input
        type="text"
        placeholder="Enter expense name"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <input
        type="number"
        placeholder="Enter amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <button onClick={editIndex !== null ? updateExpense : () => addExpense()}>
        {editIndex !== null ? "Update Expense" : "Add Expense"}
      </button>

      {editIndex !== null && (
        <button onClick={() => {
          setTitle("");
          setAmount("");
          setEditIndex(null);
        }}>
          Cancel
        </button>
      )}

      <h2>Voice Control</h2>

      <button onClick={startListening} disabled={isListening}>
        {isListening ? "Listening..." : "🎤 Speak Expense"}
      </button>

      <p>{voiceMessage}</p>
      <p>Say: Add expense food 200</p>
      <p>Say: Delete expense food</p>

      <h2>Expense List</h2>

      <ul>
        {expenses.map((expense, index) => (
          <li key={index}>
            {expense.name} - ₹{expense.Amount}

            <button onClick={() => editExpense(index)}>Edit</button>
            <button onClick={() => deleteExpense(index)}>Delete</button>
          </li>
        ))}
      </ul>

      <h2>Total: ₹{total}</h2>
    </div>
  );
}

export default App;
