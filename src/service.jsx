const api = "http://localhost:8000";
const sendApi = "/game/send";

export async function sendGameMove(move) {
  const response = await fetch(`${api}${sendApi}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(move),
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
}
