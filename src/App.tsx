
import "./index.css";
import {Board} from "./Board";
import { HTML5Backend } from 'react-dnd-html5-backend'
import { DndProvider } from 'react-dnd'


export function App() {
  return (
    <div className="app">
       <DndProvider backend={HTML5Backend}>
     <Board />
     </DndProvider>
    </div>
  );
}

export default App;
