import { Typography, Box } from "@mui/material";
import Link from "next/link"

export default function Home() {
  return (
    <main>
      <Box className="mx-auto max-w-4xl">
        <Typography variant="h1">Header Font</Typography>
        <Typography variant="body1">Body Font!</Typography>
        <Link href="/test" color="primary" className="mt-4 ">
          Test Page
        </Link>
        <br />
        <Typography variant="caption">
          Contains a page of our customized MUI components.
        </Typography>
      </Box>
    </main>
  );
}
