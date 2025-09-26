import React, { useState } from "react";
import { FaFont } from "react-icons/fa"; // font icon 🎨

const FontSizeDropdown = () => {
  const [selectedSize, setSelectedSize] = useState("16px");
  const handleChange = (e) => {
    const newSize = e.target.value;
    setSelectedSize(newSize);
    document.documentElement.style.fontSize = newSize;
    document.body.style.fontSize = newSize;
  };

  return (
    <div style={{ textAlign: "right", marginBottom: "1rem" }}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          background:  "#4367d4ff",
          borderRadius: "50px",
          padding: "8px 15px",
          boxShadow: "0px 4px 10px rgba(0,0,0,0.15)",
          transition: "all 0.3s ease",
          marginTop: "20px",
          marginRight: "20px",
        }}
      >
        <FaFont style={{ color: "white", marginRight: "10px" }} />
        <select
          value={selectedSize}
          onChange={handleChange}
          style={{
            padding: "8px 12px",
            borderRadius: "20px",
            border: "none",
            background: "#f9f9ff",
            color: "#333",
            fontWeight: "bold",
            cursor: "pointer",
            transition: "all 0.3s ease",
          }}
          onMouseOver={(e) => (e.target.style.backgroundColor = "#e0e0ff")}
          onMouseOut={(e) => (e.target.style.backgroundColor = "#f9f9ff")}
        >
          <option value="12px" style={{ color: "#1e90ff" }}>
            Small 
          </option>
          <option value="16px" style={{ color: "#28a745" }}>
            Default 
          </option>
          <option value="20px" style={{ color: "#ff9800" }}>
            Large 
          </option>
          <option value="24px" style={{ color: "#e91e63" }}>
            Extra Large 
          </option>
        </select>
      </div>
    </div>
  );
};

export default FontSizeDropdown;
