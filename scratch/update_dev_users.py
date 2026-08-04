import json

file_path = r"c:\Users\Infinity Allianze\Desktop\Cold-room-duty-calculator\prisma\dev.json"

with open(file_path, "r", encoding="utf-8") as f:
    data = json.load(f)

data["users"] = [
    {
        "id": "u1",
        "email": "social@coldco.com",
        "password": "ColdCo@7253",
        "name": "ColdCo Admin",
        "role": "admin",
        "createdAt": "2026-08-04T10:00:00.000Z"
    }
]

with open(file_path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)

print("Updated dev.json users successfully!")
