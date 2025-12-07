import { useState } from 'react';

export default function App() {
  const [word, setWord] = useState("hello");

  const handleDisp = async() => {
    try{
      const response = await window.electronAPI.ai.translate({tool: "translate", text: word});
      setWord(response);
    }
    catch(e){
      console.log(e);
    }
  }

  return (
      <>
        <p>{word}</p>
        <button onClick={handleDisp}>Click</button>
      </>
  );
}