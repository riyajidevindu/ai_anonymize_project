// components/pii/PiiChecker.tsx
"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { styled } from "@mui/material/styles";

// ---------- Types you can align with your backend ----------
type PiiItem = {
  type: string;              // e.g., "Email", "Phone", "SSN"
  value?: string | null;     // optional, backend can mask
  start?: number | null;     // character index in text
  end?: number | null;
  confidence?: number | null;// 0..1
  source: "text" | "pdf";
};

type PiiResponse = {
  ok: boolean;
  message?: string;
  hasPII: boolean;
  items: PiiItem[];
  // Optional: if backend returns a normalized text preview
  previewText?: string;
};
// -----------------------------------------------------------

const HiddenInput = styled("input")({
  display: "none",
});

function highlightMatches(text: string, items: PiiItem[]) {
  if (!text) return text;

  // Build non-overlapping ranges from items with start/end
  const ranges = items
    .filter((i) => i.source === "text" && typeof i.start === "number" && typeof i.end === "number" && i.start! >= 0 && i.end! > (i.start as number))
    .sort((a, b) => (a.start! - b.start!));

  if (ranges.length === 0) return text;

  const parts: React.ReactNode[] = [];
  let cursor = 0;

  ranges.forEach((r, idx) => {
    const s = r.start as number;
    const e = r.end as number;

    if (s > cursor) {
      parts.push(<span key={`t-${idx}-pre`}>{text.slice(cursor, s)}</span>);
    }

    parts.push(
      <mark key={`m-${idx}`} style={{ padding: "0 2px", borderRadius: 4 }}>
        {text.slice(s, e)}
      </mark>
    );

    cursor = e;
  });

  if (cursor < text.length) {
    parts.push(<span key="t-tail">{text.slice(cursor)}</span>);
  }
  return parts;
}

export default function PiiChecker() {
  const [userText, setUserText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<PiiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handlePickFile = () => fileRef.current?.click();

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (!f) return;
    if (f.type !== "application/pdf") {
      setError("Only PDF files are supported.");
      return;
    }
    setError(null);
    setFile(f);
  };

  const removeFile = () => setFile(null);

  const resetAll = () => {
    setUserText("");
    setFile(null);
    setResult(null);
    setError(null);
  };

  const canSubmit = useMemo(() => {
    return (userText && userText.trim().length > 0) || file;
  }, [userText, file]);

  const onSubmit = async () => {
    try {
      setSubmitting(true);
      setResult(null);
      setError(null);

      const form = new FormData();
      if (userText.trim()) form.append("text", userText.trim());
      if (file) form.append("file", file);

      // Hook this to your real backend route:
      // - Next.js API Route: /api/pii/check  (App Router or Pages Router)
      const res = await fetch("/api/pii/check", {
        method: "POST",
        body: form,
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "PII check failed");
      }

      const data = (await res.json()) as PiiResponse;
      setResult(data);
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const hasPII = result?.hasPII ?? false;
  const textPreview = result?.previewText ?? userText;

  return (
    <Stack spacing={3}>
      <Paper elevation={1} sx={{ p: 3 }}>
        <Stack spacing={2}>
          <TextField
            label="Type your prompt"
            placeholder="Paste or type the user prompt to check for PII…"
            multiline
            minRows={5}
            value={userText}
            onChange={(e) => setUserText(e.target.value)}
            fullWidth
          />

          <Stack direction="row" spacing={2} alignItems="center">
            <HiddenInput
              ref={fileRef}
              accept="application/pdf"
              id="pdf-file"
              type="file"
              onChange={onFileChange}
            />
            <Button
              variant="outlined"
              startIcon={<UploadFileOutlinedIcon />}
              onClick={handlePickFile}
            >
              Upload PDF
            </Button>

            {file && (
              <Chip
                label={file.name}
                onDelete={removeFile}
                deleteIcon={<DeleteOutlineIcon />}
                sx={{ maxWidth: 360 }}
              />
            )}

            <Box flexGrow={1} />

            <Tooltip title="Clear all">
              <span>
                <IconButton onClick={resetAll} disabled={submitting && !result}>
                  <RestartAltIcon />
                </IconButton>
              </span>
            </Tooltip>

            <Button
              variant="contained"
              disabled={!canSubmit || submitting}
              onClick={onSubmit}
            >
              {submitting ? "Checking…" : "Check PII"}
            </Button>
          </Stack>

          {submitting && <LinearProgress />}
          {error && (
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          )}
        </Stack>
      </Paper>

      {result && (
        <Paper elevation={1} sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h6" fontWeight={700}>
                Result
              </Typography>
              {hasPII ? (
                <Chip label="PII Found" color="error" size="small" />
              ) : (
                <Chip label="No PII Detected" color="success" size="small" />
              )}
            </Stack>

            {/* Summary chips */}
            <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
              {result.items.length > 0 ? (
                result.items.map((it, idx) => (
                  <Chip
                    key={`${it.type}-${idx}`}
                    label={`${it.type}${it.confidence != null ? ` (${Math.round((it.confidence || 0) * 100)}%)` : ""}`}
                    variant="outlined"
                    size="small"
                  />
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No items to display.
                </Typography>
              )}
            </Stack>

            <Divider />

            {/* Highlighted preview of text input */}
            {textPreview && (
              <Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Highlighted text preview
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    maxHeight: 320,
                    overflow: "auto",
                    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
                    lineHeight: 1.6,
                  }}
                >
                  <Typography component="div" sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                    {highlightMatches(textPreview, result.items)}
                  </Typography>
                </Paper>
              </Box>
            )}

            {/* List view */}
            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Detected entities
              </Typography>
              <Stack spacing={1}>
                {result.items.length > 0 ? (
                  result.items.map((it, idx) => (
                    <Paper
                      key={idx}
                      variant="outlined"
                      sx={{ p: 1.5, display: "grid", gridTemplateColumns: "1fr auto", alignItems: "center" }}
                    >
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {it.type}
                        </Typography>
                        {it.value && (
                          <Typography variant="body2" color="text.secondary">
                            {it.value}
                          </Typography>
                        )}
                        <Typography variant="caption" color="text.secondary">
                          Source: {it.source.toUpperCase()}
                          {typeof it.confidence === "number" ? ` • Confidence: ${Math.round((it.confidence || 0) * 100)}%` : ""}
                          {typeof it.start === "number" && typeof it.end === "number"
                            ? ` • Range: ${it.start}-${it.end}`
                            : ""}
                        </Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={it.source === "pdf" ? "PDF" : "Text"}
                        variant="outlined"
                      />
                    </Paper>
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Nothing detected.
                  </Typography>
                )}
              </Stack>
            </Box>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
