import React, { useState } from "react";
import {
  Grid,
  TextField,
  Button,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Box,
  Card,
  CardContent,
  CardActions,
  Chip,
  Stack,
} from "@mui/material";
import api from "../services/api";

export default function SearchAndBook() {
  const [capacityRequired, setCapacityRequired] = useState("");
  const [fromPincode, setFromPincode] = useState("");
  const [toPincode, setToPincode] = useState("");
  const [startTime, setStartTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState(null);

  const search = async () => {
    setLoading(true);
    setMessage(null);
    setResults([]);
    try {
      const isoStart = new Date(startTime).toISOString();
      const res = await api.get("/api/vehicles/available", {
        params: {
          capacityRequired: Number(capacityRequired),
          fromPincode,
          toPincode,
          startTime: isoStart,
        },
      });
      setResults(res.data);
      if (!res.data.length) setMessage("No vehicles available.");
    } catch (err) {
      setMessage(err.response?.data?.message || "Search error");
    } finally {
      setLoading(false);
    }
  };

  const bookNow = async (vehicleId) => {
    setMessage("Booking...");
    try {
      const isoStart = new Date(startTime).toISOString();
      await api.post("/api/bookings", {
        vehicleId,
        fromPincode,
        toPincode,
        startTime: isoStart,
        customerId: "customer-123",
      });
      setMessage("✅ Booking successful!");
      await search(); // refresh availability
    } catch (err) {
      if (err.response?.status === 409) {
        setMessage("❌ Vehicle became unavailable, try again.");
      } else {
        setMessage(err.response?.data?.message || "Booking error");
      }
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1000, mx: "auto" }}>
      <Typography variant="h4" gutterBottom align="center" fontWeight="bold">
         Search & Book Vehicles
      </Typography>

      {/* Search Form */}
      <Paper
        elevation={4}
        sx={{
          p: 4,
          mb: 4,
          borderRadius: 3,
          background: "linear-gradient(145deg, #f9f9f9, #ffffff)",
        }}
      >
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Capacity Required (KG)"
              type="number"
              value={capacityRequired}
              onChange={(e) => setCapacityRequired(e.target.value)}
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="From Pincode"
              value={fromPincode}
              onChange={(e) => setFromPincode(e.target.value)}
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="To Pincode"
              value={toPincode}
              onChange={(e) => setToPincode(e.target.value)}
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Start Date & Time"
              type="datetime-local"
              InputLabelProps={{ shrink: true }}
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} textAlign="center">
            <Button
              variant="contained"
              color="primary"
              onClick={search}
              disabled={loading}
              size="large"
              sx={{ px: 4, py: 1.5, borderRadius: 2, fontWeight: "bold" }}
              startIcon={loading && <CircularProgress size={20} />}
            >
              {loading ? "Searching..." : "🔍 Search Availability"}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Alerts */}
      {message && (
        <Box mb={3}>
          <Alert
            severity={
              message.includes("❌")
                ? "error"
                : message.includes("✅")
                ? "success"
                : "info"
            }
          >
            {message}
          </Alert>
        </Box>
      )}

      {/* Results */}
      {results.length > 0 && (
        <Grid container spacing={3}>
          {results.map((v) => (
            <Grid key={v._id} item xs={12} sm={6} md={4}>
              <Card
                elevation={3}
                sx={{
                  borderRadius: 3,
                  transition: "0.3s",
                  "&:hover": { boxShadow: 6, transform: "translateY(-5px)" },
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom fontWeight="bold">
                    {v.name}
                  </Typography>

                  <Stack direction="row" spacing={1} flexWrap="wrap" mb={2}>
                    <Chip label={`Capacity: ${v.capacityKg} kg`} />
                    <Chip label={`Tyres: ${v.tyres}`} />
                    <Chip label={`Duration: ${v.estimatedRideDurationHours}h`} />
                  </Stack>
                </CardContent>

                <CardActions sx={{ p: 2 }}>
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={() => bookNow(v._id)}
                    fullWidth
                    sx={{ borderRadius: 2, fontWeight: "bold" }}
                  >
                    Book Now
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
