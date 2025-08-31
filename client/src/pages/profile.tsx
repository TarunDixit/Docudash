import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    company: "",
    address: "",
  });
  const [editing, setEditing] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleEdit = () => setEditing(true);
  const handleSave = () => setEditing(false);

  return (
    <div className="max-w-xl mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle>My Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-6">
            <Input
              name="name"
              value={profile.name}
              onChange={handleChange}
              placeholder="Full Name"
              disabled={!editing}
            />
            <Input
              name="email"
              value={profile.email}
              onChange={handleChange}
              placeholder="Email"
              disabled={!editing}
            />
            <Input
              name="phone"
              value={profile.phone}
              onChange={handleChange}
              placeholder="Phone Number"
              disabled={!editing}
            />
            <Input
              name="role"
              value={profile.role}
              onChange={handleChange}
              placeholder="Role/Position"
              disabled={!editing}
            />
            <Input
              name="company"
              value={profile.company}
              onChange={handleChange}
              placeholder="Company"
              disabled={!editing}
            />
            <Input
              name="address"
              value={profile.address}
              onChange={handleChange}
              placeholder="Address"
              disabled={!editing}
            />
            <div className="flex gap-4 pt-4">
              {!editing ? (
                <Button type="button" onClick={handleEdit} className="bg-blue-600 text-white">Edit</Button>
              ) : (
                <Button type="button" onClick={handleSave} className="bg-green-600 text-white">Save</Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
