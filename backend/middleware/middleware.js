import jwt from 'jsonwebtoken';

const reporteConsulta = async (req, res, next) => {
  try {
    const query = req.query
    const url = req.url
    
    console.log(
      `Hoy ${new Date()} 
      se ha recibido una consulta de la ruta ${url}
      con datos de query ${JSON.stringify(query)}`,   
    )
    next()
  } catch (error) {
    console.log(error)
  }
}

const verifyCredentials = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {

    return res.status(400).send({ message: 'Email y contraseña son obligatorios.' });
  }
  next();
};


const verifyToken = (req, res, next) => {

  const authHeader = req.headers.authorization; 
  if (!authHeader || !authHeader.startsWith('Bearer ')) {

    return res.status(401).send({ message: 'Token no proporcionado o inválido.' });
  }
  const token = authHeader.split(' ')[1]; 
  try {
    const decoded = jwt.verify(token, process.env.SUPERKEY); 
    req.email = decoded.email;
    next();
  } catch (error) {
    res.status(401).send({ message: 'Token inválido o expirado.' }); 
  }
};  


export {reporteConsulta, verifyCredentials, verifyToken };