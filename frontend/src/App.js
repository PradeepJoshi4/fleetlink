import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import { AppBar, Toolbar, Typography, Button, Container, Box } from "@mui/material";
import AddVehicle from "./components/AddVehicle";
import SearchAndBook from "./components/SearchAndBook";

function App() {
  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Header / Navbar */}
      <AppBar position="static" color="primary">
        <Toolbar>
          <Typography
            variant="h6"
            component="div"
            sx={{ flexGrow: 1, fontWeight: "bold" }}
          >
            FleetLink - Vehicle Booking
          </Typography>
          <Button
            color="inherit"
            component={Link}
            to="/"
            sx={{ textTransform: "none" }}
          >
            Search & Book
          </Button>
          <Button
            color="inherit"
            component={Link}
            to="/add"
            sx={{ textTransform: "none" }}
          >
            Add Vehicle
          </Button>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container sx={{ mt: 4 }}>
        <Routes>
          <Route path="/" element={<SearchAndBook />} />
          <Route path="/add" element={<AddVehicle />} />
        </Routes>
      </Container>
    </Box>
  );
}

export default App;
