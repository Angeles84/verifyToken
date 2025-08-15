import express from "express";
import cors from "cors";
import { reporteConsulta, verifyCredentials, verifyToken } from './middleware/middleware.js';
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import { pool } from "./database/connection.js";
//
import "dotenv/config";

const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json())
app.use(reporteConsulta);
app.use(cors());

import { registrarUsuario, logearUsuario } from './models/model.js';

app.post("/usuarios", async (req, res) => {
  try {
    const { email, password, rol, lenguage } = req.body;
    const user = await registrarUsuario(email, password, rol, lenguage)
    
    res.status(201).send({ message: "Usuario registrado con éxito.", user });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Error al registrar usuario.", error });
  }
});

app.post("/login", verifyCredentials, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await logearUsuario(email)

    if (!user) {
      return res
        .status(404)
        .json({ message: "Email o contraseña incorrectos." });
    }
    const isPasswordValid = bcrypt.compareSync(password, user.password)

    if(!isPasswordValid){
      return res.status(401).json({message: "No autorizado."})
    }

    const token = jwt.sign({ email }, process.env.SUPERKEY, { expiresIn: "1h" });
    return res.status(200).json({token})

  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    res.status(500).send({ message: "Error al iniciar sesión.", error });
  }
});

app.get("/usuarios", verifyToken, async (req, res) => {
   try {
    const query = "SELECT * FROM usuarios WHERE email = $1";
    const { rows } = await pool.query(query, [req.email]);

    if (rows.length === 0) return res.status(404).send({ message: "Usuario no encontrado." });

    res.send(rows);
  } catch (error) {
    console.error("Error al obtener usuario:", error);
    res.status(500).send({ message: "Error al obtener usuario.", error });
  }
});


app.listen(PORT, () => {
  console.log(`Server listening on port http://localhost:${PORT}`);
});

