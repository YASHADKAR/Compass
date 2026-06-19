import { BrowserRouter, Routes, Route } from "react-router-dom";
import "@/App.css";
import Home from "@/pages/Home";
import Generate from "@/pages/Generate";
import Result from "@/pages/Result";
import Grain from "@/components/Grain";

function App() {
  return (
    <div className="App font-sans">
      <Grain />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/generate" element={<Generate />} />
          <Route path="/compass/:id" element={<Result />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
