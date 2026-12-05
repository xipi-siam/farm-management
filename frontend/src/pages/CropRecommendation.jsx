import { useState } from "react";
import api, { errorMessage } from "../api";
import { Alert, Button, Card, ConfidenceBar, Input } from "../components/UI";

const FIELDS = [
  { key: "N", label: "Nitrogen (N)", min: 0, max: 200, hint: "0 to 200" },
  { key: "P", label: "Phosphorus (P)", min: 0, max: 200, hint: "0 to 200" },
  { key: "K", label: "Potassium (K)", min: 0, max: 250, hint: "0 to 250" },
  { key: "temperature", label: "Temperature", min: -10, max: 60, hint: "degrees Celsius" },
  { key: "humidity", label: "Humidity", min: 0, max: 100, hint: "percent" },
  { key: "ph", label: "Soil pH", min: 0, max: 14, hint: "0 to 14" },
  { key: "rainfall", label: "Rainfall", min: 0, max: 500, hint: "millimetres" },
];

const EXAMPLE = { N: 90, P: 42, K: 43, temperature: 21, humidity: 82, ph: 6.5, rainfall: 203 };
const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.key, ""]));

export default function CropRecommendation() {
  const [values, setValues] = useState(EMPTY);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setResult(null);
    setBusy(true);
    try {
      const body = Object.fromEntries(
        FIELDS.map((f) => [f.key, Number(values[f.key])])
      );
      const { data } = await api.post("/predict/crop", body);
      setResult(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Crop Recommendation</h2>
        <p className="text-gray-500">Enter your soil and weather values to find the best crop.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Soil and weather"
          action={
            <Button variant="ghost" type="button" onClick={() => setValues(EXAMPLE)}>
              Fill example
            </Button>
          }
        >
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {FIELDS.map((f) => (
                <Input
                  key={f.key}
                  label={f.label}
                  hint={f.hint}
                  type="number"
                  step="any"
                  min={f.min}
                  max={f.max}
                  required
                  value={values[f.key]}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                />
              ))}
            </div>
            <Alert>{error}</Alert>
            <Button type="submit" busy={busy}>
              {busy ? "Analysing..." : "Recommend crop"}
            </Button>
          </form>
        </Card>

        <Card title="Result">
          {!result ? (
            <p className="text-sm text-gray-500">
              {busy ? "Working on it..." : "Your recommendation will appear here."}
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Best crop for these conditions</p>
                <p className="text-3xl font-bold capitalize text-green-700">
                  {result.recommended_crop}
                </p>
              </div>
              <ConfidenceBar value={result.confidence} />
              {result.alternatives.length > 0 && (
                <div>
                  <p className="mb-1 text-sm font-medium">Other possible crops</p>
                  <ul className="text-sm text-gray-600">
                    {result.alternatives.map((a) => (
                      <li key={a.crop} className="flex justify-between border-b py-1 capitalize">
                        <span>{a.crop}</span>
                        <span>{Math.round(a.confidence * 100)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}