import { useState } from "react";
import { Button } from "@/components/ui/button";

interface CircleProps {
  user: any;
  onLogout: () => void;
}

const Circle: React.FC<CircleProps> = ({ user, onLogout }) => {
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <div className="relative">
      <div
        onClick={() => setShowUserMenu(!showUserMenu)}
        className="w-10 h-10 rounded-full bg-primary text-primary-foreground 
                   flex items-center justify-center cursor-pointer select-none"
      >
        {user?.name?.charAt(0).toUpperCase()}
      </div>
      {showUserMenu && (
        <div
          className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg 
                     p-4 border animate-in fade-in zoom-in-90 duration-200"
        >
          <p className="font-semibold">{user.name}</p>
          <p className="text-sm text-gray-500">{user.email}</p>

          <Button
            onClick={onLogout}
            className="w-full mt-3"
            variant="destructive"
          >
            Logout
          </Button>
        </div>
      )}
    </div>
  );
};

export default Circle;
