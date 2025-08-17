// app/pii-checker/page.tsx
import { Container, Box, Typography } from "@mui/material";
import PiiChecker from "./PIIChecker/checker";

export const metadata = {
  title: "PII Checker",
};

export default function PiiCheckerPage() {
  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700}>
          PII Checker
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Type a prompt or upload a PDF to check whether it contains PII.
        </Typography>
      </Box>
      <PiiChecker />
    </Container>
  );
}
