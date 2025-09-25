// src/controllers/conductoresController.js
const pool = require("../config/db");
const bcrypt = require('bcryptjs');

// LEER (GET /)
const listarConductores = async (req, res) => {
  try {
    const idEmpresa = req.user?.idEmpresa || 1; // Fallback a empresa 1 si no hay usuario
    // Obtenemos los filtros desde los query params de la URL
    const { estConductor, tipLicConductor, conVehiculo } = req.query;

        let query = `
            SELECT 
                c.idConductor, c.tipLicConductor, c.fecVenLicConductor, c.estConductor,
                u.idUsuario, u.nomUsuario, u.apeUsuario, u.email,
                u.numDocUsuario, u.telUsuario, u.estActivo,
                v.plaVehiculo
            FROM Conductores c
            JOIN Usuarios u ON c.idUsuario = u.idUsuario
            LEFT JOIN Vehiculos v ON c.idConductor = v.idConductorAsignado
            WHERE c.idEmpresa = ?
        `;
        
        const params = [idEmpresa];

        // Construimos la consulta dinámicamente si llegan filtros
        if (estConductor) {
            query += ` AND c.estConductor = ?`;
            params.push(estConductor);
        }
        if (tipLicConductor) {
            query += ` AND c.tipLicConductor = ?`;
            params.push(tipLicConductor);
        }
        if (conVehiculo === 'true') {
            query += ` AND v.plaVehiculo IS NOT NULL`;
        } else if (conVehiculo === 'false') {
            query += ` AND v.plaVehiculo IS NULL`;
        }
        
        query += ` ORDER BY u.nomUsuario ASC;`;

        const [conductores] = await pool.query(query, params);
        res.json(conductores);

    } catch (error) {
        console.error("Error al listar conductores:", error);
        res.status(500).json({ message: "Error del servidor." });
    }
};

// CREAR (POST /)
const crearConductor = async (req, res) => {
    const { nomUsuario, apeUsuario, email, numDocUsuario, telUsuario, tipLicConductor, fecVenLicConductor } = req.body;
    const idEmpresa = req.user.idEmpresa;
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();
        const [rol] = await connection.query("SELECT idRol FROM Roles WHERE nomRol = 'CONDUCTOR'");
        const passwordHash = await bcrypt.hash('Password123!', 10); // Contraseña por defecto

        const [userResult] = await connection.query(
            `INSERT INTO Usuarios (nomUsuario, apeUsuario, email, numDocUsuario, telUsuario, passwordHash, idRol, idEmpresa, estActivo)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
            [nomUsuario, apeUsuario, email, numDocUsuario, telUsuario, passwordHash, rol[0].idRol, idEmpresa]
        );
        const idUsuario = userResult.insertId;

        const [driverResult] = await connection.query(
            `INSERT INTO Conductores (idUsuario, tipLicConductor, fecVenLicConductor, idEmpresa, estConductor)
             VALUES (?, ?, ?, ?, 'ACTIVO')`,
            [idUsuario, tipLicConductor, fecVenLicConductor, idEmpresa]
        );
        
        await connection.commit();

        // Notificar vía WebSocket después de crear el conductor
        if (global.realTimeService) {
            const notification = {
                type: 'conductor_nuevo',
                title: '👨‍💼 Nuevo Conductor Registrado',
                message: `Se ha registrado el conductor ${nomUsuario} ${apeUsuario}`,
                data: {
                    idConductor: driverResult.insertId,
                    nomConductor: nomUsuario,
                    apeConductor: apeUsuario,
                    idEmpresa: idEmpresa,
                    tipLicConductor: tipLicConductor,
                    fecVenLicConductor: fecVenLicConductor,
                    estConductor: 'ACTIVO'
                },
                priority: 'medium'
            };

            global.realTimeService.sendToEmpresa(idEmpresa, 'conductor:created', notification);
        }

        res.status(201).json({ message: "Conductor creado exitosamente." });
    } catch (error) {
        await connection.rollback();
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: "El correo o documento ya está registrado." });
        res.status(500).json({ message: "Error al crear conductor." });
    } finally {
        connection.release();
    }
};

// ACTUALIZAR (PUT /:idConductor)
const actualizarConductor = async (req, res) => {
    const { idConductor } = req.params;
    const { nomUsuario, apeUsuario, email, numDocUsuario, telUsuario, tipLicConductor, fecVenLicConductor, estConductor } = req.body;
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();
        const [driver] = await connection.query("SELECT idUsuario FROM Conductores WHERE idConductor = ?", [idConductor]);
        if (driver.length === 0) throw new Error("Conductor no encontrado");
        
        await connection.query(
            `UPDATE Usuarios SET nomUsuario = ?, apeUsuario = ?, email = ?, numDocUsuario = ?, telUsuario = ? 
             WHERE idUsuario = ?`,
            [nomUsuario, apeUsuario, email, numDocUsuario, telUsuario, driver[0].idUsuario]
        );

        await connection.query(
            `UPDATE Conductores SET tipLicConductor = ?, fecVenLicConductor = ?, estConductor = ?
             WHERE idConductor = ?`,
            [tipLicConductor, fecVenLicConductor, estConductor, idConductor]
        );

        await connection.commit();
        res.json({ message: "Conductor actualizado." });
    } catch (error) {
        await connection.rollback();
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: "El correo o documento ya pertenece a otro." });
        res.status(500).json({ message: "Error al actualizar conductor." });
    } finally {
        connection.release();
    }
};

// ELIMINAR (DELETE /:idConductor)
const eliminarConductor = async (req, res) => {
    const { idConductor } = req.params;
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();
        const [driver] = await connection.query("SELECT idUsuario FROM Conductores WHERE idConductor = ?", [idConductor]);
        if (driver.length === 0) throw new Error("Conductor no encontrado");

        await connection.query("DELETE FROM Conductores WHERE idConductor = ?", [idConductor]);
        await connection.query("DELETE FROM Usuarios WHERE idUsuario = ?", [driver[0].idUsuario]);
        
        await connection.commit();
        res.json({ message: "Conductor eliminado." });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: "Error al eliminar conductor." });
    } finally {
        connection.release();
    }
};

const getConductoresDisponibles = async (req, res) => {
  try {
    const [conductores] = await pool.query(`
      SELECT
        c.idConductor,
        u.nomUsuario,
        u.apeUsuario,
        c.tipLicConductor,
        c.fecVenLicConductor
      FROM Conductores c
      JOIN Usuarios u ON c.idUsuario = u.idUsuario
      WHERE c.estConductor = 'ACTIVO'
      AND c.idConductor NOT IN (
        SELECT DISTINCT idConductorAsignado
        FROM Vehiculos
        WHERE idConductorAsignado IS NOT NULL
      )
      ORDER BY u.nomUsuario ASC
    `);

    res.json(conductores);
  } catch (error) {
    console.error('Error al obtener conductores disponibles:', error);
    res.status(500).json({ message: 'Error del servidor.' });
  }
};

// Obtener ubicaciones de conductores para el mapa
const getUbicacionesConductores = async (req, res) => {
  try {
    const idEmpresa = req.user?.idEmpresa;

    if (!idEmpresa) {
      return res.status(400).json({
        success: false,
        message: 'ID de empresa requerido'
      });
    }

    const [drivers] = await pool.query(`
      SELECT
        c.idConductor,
        u.nomUsuario as nomConductor,
        u.apeUsuario as apeConductor,
        c.latitud,
        c.longitud,
        c.ultimaUbicacion,
        c.velocidad,
        v.plaVehiculo,
        v.marVehiculo,
        v.modVehiculo
      FROM Conductores c
      JOIN Usuarios u ON c.idUsuario = u.idUsuario
      LEFT JOIN Vehiculos v ON c.idVehiculoActual = v.idVehiculo
      WHERE c.idEmpresa = ?
        AND c.latitud IS NOT NULL
        AND c.longitud IS NOT NULL
        AND c.estConductor = 'ACTIVO'
      ORDER BY c.ultimaUbicacion DESC
    `, [idEmpresa]);

    // Formatear datos para el frontend
    const driverLocations = drivers.map(driver => ({
      idConductor: driver.idConductor,
      nomConductor: driver.nomConductor,
      apeConductor: driver.apeConductor,
      lat: parseFloat(driver.latitud),
      lon: parseFloat(driver.longitud),
      timestamp: driver.ultimaUbicacion,
      velocidad: driver.velocidad || 0,
      placaVehiculo: driver.plaVehiculo,
      marcaVehiculo: driver.marVehiculo,
      modeloVehiculo: driver.modVehiculo
    }));

    res.json({
      success: true,
      data: driverLocations,
      count: driverLocations.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error al obtener ubicaciones de conductores:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener ubicaciones de conductores',
      error: error.message
    });
  }
};

// Actualizar ubicación de conductor (para app móvil)
const actualizarUbicacionConductor = async (req, res) => {
  try {
    const { idConductor } = req.params;
    const { lat, lon, velocidad } = req.body;
    const idUsuario = req.user.idUsuario;

    // Verificar que el conductor existe y pertenece al usuario
    const [conductor] = await pool.query(`
      SELECT c.idEmpresa, c.idUsuario
      FROM Conductores c
      WHERE c.idConductor = ?
    `, [idConductor]);

    if (conductor.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Conductor no encontrado'
      });
    }

    // Verificar permisos (solo el conductor mismo puede actualizar su ubicación)
    if (conductor[0].idUsuario !== idUsuario) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para actualizar esta ubicación'
      });
    }

    // Actualizar ubicación
    await pool.query(`
      UPDATE Conductores
      SET latitud = ?, longitud = ?, ultimaUbicacion = ?, velocidad = ?
      WHERE idConductor = ?
    `, [lat, lon, new Date(), velocidad || 0, idConductor]);

    // Obtener datos actualizados para broadcast
    const [updatedDriver] = await pool.query(`
      SELECT
        c.idConductor,
        u.nomUsuario as nomConductor,
        u.apeUsuario as apeConductor,
        c.latitud,
        c.longitud,
        c.ultimaUbicacion,
        c.velocidad,
        v.plaVehiculo,
        v.marVehiculo,
        v.modVehiculo
      FROM Conductores c
      JOIN Usuarios u ON c.idUsuario = u.idUsuario
      LEFT JOIN Vehiculos v ON c.idVehiculoActual = v.idVehiculo
      WHERE c.idConductor = ?
    `, [idConductor]);

    const locationData = {
      idConductor: updatedDriver[0].idConductor,
      nomConductor: updatedDriver[0].nomConductor,
      apeConductor: updatedDriver[0].apeConductor,
      lat: parseFloat(updatedDriver[0].latitud),
      lon: parseFloat(updatedDriver[0].longitud),
      timestamp: updatedDriver[0].ultimaUbicacion,
      velocidad: updatedDriver[0].velocidad || 0,
      placaVehiculo: updatedDriver[0].plaVehiculo,
      marcaVehiculo: updatedDriver[0].marVehiculo,
      modeloVehiculo: updatedDriver[0].modVehiculo
    };

    // Notificar vía WebSocket
    if (global.realTimeService) {
      global.realTimeService.sendToEmpresa(conductor[0].idEmpresa, 'driver:new_location', locationData);
    }

    res.json({
      success: true,
      message: 'Ubicación actualizada correctamente',
      data: locationData
    });

  } catch (error) {
    console.error('Error al actualizar ubicación de conductor:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar ubicación',
      error: error.message
    });
  }
};

module.exports = {
  listarConductores,
  crearConductor,
  actualizarConductor,
  eliminarConductor,
  getConductoresDisponibles,
  getUbicacionesConductores,
  actualizarUbicacionConductor
};