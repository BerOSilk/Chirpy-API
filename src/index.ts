import express from "express";
import {Request, Response} from "express";

const app = express();
const PORT = 8080

app.use("/app", express.static("./src/app"));
app.use("/app/assets/logo.png", express.static("./src/app/assets/logo.png"));

app.get("/healthz", handlerReadiness)

app.listen(PORT, () => console.log(`Server is running on: ${PORT}`));

function handlerReadiness(req: Request, res: Response) {
    res.set({
        "Content-type": "text/plain",
        "charset": "utf-8",
    });
    res.send("OK");
}