
from app.database import get_db_connection

def main():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("SELECT DATABASE(), VERSION()")
        database, version = cursor.fetchone()

        print("SUCCESS: Connected to MySQL!")
        print("Database:", database)
        print("MySQL Version:", version)

    except Exception as error:
        print("CONNECTION FAILED:", error)

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


if __name__ == "__main__":
    main()
