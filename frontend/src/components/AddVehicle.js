import React, { useState } from "react";
import {
  TextField,
  Button,
  Paper,
  Typography,
  Box,
  Alert,
  CircularProgress,
} from "@mui/material";
import api from "../services/api";

export default function AddVehicle() {
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [tyres, setTyres] = useState("");
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await api.post("/api/vehicles", {
        name,
        capacityKg: Number(capacity),
        tyres: Number(tyres),
      });
      setMessage({ type: "success", text: `Vehicle added: ${res.data.name}` });
      setName("");
      setCapacity("");
      setTyres("");
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Error adding vehicle",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box
      sx={{
        maxWidth: 500,
        mx: "auto",
        mt: 5,
        p: 3,
      }}
    >
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom align="center">
          Add Vehicle
        </Typography>

        {message && (
          <Alert
            severity={message.type}
            sx={{ mb: 2 }}
          >
            {message.text}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            required
            sx={{ mb: 2 }}
          />
          <TextField
            label="Capacity (KG)"
            type="number"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            fullWidth
            required
            sx={{ mb: 2 }}
          />
          <TextField
            label="Tyres"
            type="number"
            value={tyres}
            onChange={(e) => setTyres(e.target.value)}
            fullWidth
            required
            sx={{ mb: 2 }}
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={loading}
            startIcon={loading && <CircularProgress size={20} />}
          >
            {loading ? "Adding..." : "Add Vehicle"}
          </Button>
        </form>
      </Paper>
    </Box>
  );
}
