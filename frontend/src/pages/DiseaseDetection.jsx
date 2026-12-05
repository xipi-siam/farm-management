import { useEffect, useRef, useState } from "react";
import api, { errorMessage } from "../api";
import { Alert, Button, Card, ConfidenceBar } from "../components/UI";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export default function DiseaseDetection() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [fieldOptions, setFieldOptions] = useState([]);
  const [fieldId, setFieldId] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");

  // Load all of the user's fields so the result can be saved as a report
  useEffect(() => {
    async function loadFields() {
      try {
        const farms = (await api.get("/farms")).data;
        const lists = await Promise.all(
          farms.map((f) => api.get(`/farms/${f.id}/fields`))
        );
        const options = [];
        lists.forEach((res, i) => {
          res.data.forEach((field) =>
            options.push({ id: field.id, label: `${farms[i].name} - ${field.name}` })
          );
        });
        setFieldOptions(options);
        if (options.length > 0) setFieldId(String(options[0].id));
      } catch {
        /* the page still works for analysing without saving */
      }
    }
    loadFields();
  }, []);

  // Free the preview URL when it changes
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function chooseFile(f) {
    setError("");
    setResult(null);
    setSaved("");
    if (!f) return;
    if (!ALLOWED.includes(f.type)) {
      setError("Please choose a JPG, PNG or WEBP image.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("The image is larger than 5 MB.");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    chooseFile(e.dataTransfer.files[0]);
  }

  async function analyse() {
    setError("");
    setSaved("");
    setBusy(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const { data } = await api.post("/predict/disease", form);
      setResult(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function saveReport() {
    setError("");
    setSaving(true);
    try {
      const form = new FormData();
      form.append("field_id", fieldId);
      form.append("image", file);
      const { data } = await api.post("/disease-reports", form);
      setSaved(`Report #${data.id} was saved and sent to the agricultural officers.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Disease Detection</h2>
        <p className="text-gray-500">Upload a clear photo of one leaf to check for disease.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="1. Choose a photo">
          <div
            onClick={() => inputRef.current.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-center ${
              dragging ? "border-green-600 bg-green-50" : "border-gray-300 hover:bg-gray-50"
            }`}
          >
            {preview ? (
              <img src={preview} alt="Selected leaf" className="max-h-64 rounded" />
            ) : (
              <>
                <p className="font-medium">Drag and drop an image here</p>
                <p className="text-sm text-gray-500">or click to browse (JPG, PNG, WEBP, up to 5 MB)</p>
              </>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => chooseFile(e.target.files[0])}
          />

          <div className="mt-4 space-y-3">
            <Alert>{error}</Alert>
            <Button onClick={analyse} busy={busy} disabled={!file}>
              {busy ? "Analysing..." : "Analyse photo"}
            </Button>
          </div>
        </Card>

        <Card title="2. Result">
          {!result ? (
            <p className="text-sm text-gray-500">
              {busy ? "Analysing, this takes a second or two..." : "The result will appear here."}
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">{result.plant}</p>
                <p className={`text-2xl font-bold ${result.is_healthy ? "text-green-700" : "text-red-600"}`}>
                  {result.condition}
                </p>
              </div>

              <ConfidenceBar value={result.confidence} />

              {result.low_confidence && (
                <Alert kind="warning">
                  The model is not sure about this photo. Try a closer, well-lit photo of a
                  single leaf, or save it as a report so an officer can check it.
                </Alert>
              )}

              <div className="rounded bg-green-50 p-3 text-sm">
                <p className="mb-1 font-medium">Advice</p>
                <p className="text-gray-700">{result.advice}</p>
              </div>

              {result.alternatives.length > 0 && (
                <div>
                  <p className="mb-1 text-sm font-medium">Other possibilities</p>
                  <ul className="text-sm text-gray-600">
                    {result.alternatives.map((a, i) => (
                      <li key={i} className="flex justify-between border-b py-1">
                        <span>{a.plant} - {a.condition}</span>
                        <span>{Math.round(a.confidence * 100)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border-t pt-4">
                <p className="mb-2 text-sm font-medium">3. Send to an agricultural officer (optional)</p>
                {fieldOptions.length === 0 ? (
                  <p className="text-sm text-gray-500">Add a farm and a field first to save reports.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={fieldId}
                      onChange={(e) => setFieldId(e.target.value)}
                      className="rounded border bg-white px-3 py-2 text-sm"
                    >
                      {fieldOptions.map((o) => (
                        <option key={o.id} value={o.id}>{o.label}</option>
                      ))}
                    </select>
                    <Button variant="ghost" onClick={saveReport} busy={saving} disabled={Boolean(saved)}>
                      {saving ? "Saving..." : "Save report"}
                    </Button>
                  </div>
                )}
                {saved && <div className="mt-2"><Alert kind="success">{saved}</Alert></div>}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}