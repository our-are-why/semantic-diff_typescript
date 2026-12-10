import { render } from "preact"
import { Gallery } from "./Gallery.tsx"
import "./styles/document.css"

render(<Gallery />, document.getElementById("gallery")!)
