import { useState } from "react"
import "./App.css";

function App(){
 
  const[title,setTitle]=useState("");
  const[amount,setAmount]=useState("");
  const[expenses,setExpenses]=useState([]);
  const addExpense=()=>{
    const newExpense= {
    name:title,
    Amount:amount
    };
  setExpenses([
    ...expenses,newExpense

  ]);
};
  const deleteExpense =(index)=>{
    setExpenses(
     expenses.filter((_,i)  =>  i!==index)
    );
  };

  return(
    <>
    <h1>Expense task</h1>
    <input type="text" placeholder="enter name"
    value={title}
    onChange={(e)=>setTitle(e.target.value)}/>
    <input type="number" placeholder="enter amount"
    value={amount}
    onChange={(e)=>setAmount(e.target.value)}/>
    <button onClick={addExpense}>AddExpense</button>
    <ul>
    {
      expenses.map((expense,index)=> (
        <li key={index}>
          {expense.name}-{expense.Amount}
          <button onClick={()=> deleteExpense(index)}>Delete</button>
        </li>))}
    </ul></>
    );
}

export default App;