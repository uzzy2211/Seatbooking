
import mysql.connector
from mysql.connector import Error

from app.config import (
    DB_HOST,
    DB_PORT,
    DB_USER,
    DB_PASSWORD,
    DB_NAME,
)


def get_db_connection():
    """Create a connection to the CineSync MySQL database."""
    try:
        connection = mysql.connector.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME,
            connection_timeout=10,
        )
        return connection

    except Error as error:
        print("MySQL connection error:", error)
        raise
