import { Pencil, LockKeyhole, LockKeyholeOpen } from "lucide-react";
import { User, UserRole, UserStatus, USER_ROLE_LABEL, USER_ROLE_COLOR } from "../types/user.types";
import { CustomAvatar } from "@/src/components/common";

interface UserRowProps {
  user: User;
  departmentName?: string;
  onEdit: () => void;
  onToggleStatus: () => void;
}

export default function UserRow({ user, departmentName, onEdit, onToggleStatus }: UserRowProps) {
  const roleLabel = USER_ROLE_LABEL[user.role] ?? user.role;
  const roleColor = USER_ROLE_COLOR[user.role] ?? "text-[#3b526b]";
  const isActive = user.status === UserStatus.ACTIVE;

  return (
    <tr className="hover:bg-[#eff8ff]/70 transition-colors">
      {/* Người dùng */}
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <CustomAvatar
            name={user.name}
            src={user.avatar}
            className={!isActive ? "opacity-50" : ""}
          />
          <span className={`text-[13px] font-bold whitespace-nowrap ${isActive ? "text-[#0b1f3a]" : "text-[#5b728a]/70"}`}>
            {user.name}
          </span>
        </div>
      </td>

      {/* Email */}
      <td className="px-4 py-3.5">
        <span className={`text-[13px] ${isActive ? "text-[#3b526b]" : "text-[#5b728a]/70"}`}>
          {user.email}
        </span>
      </td>

      {/* Vai trò */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        <span className={`text-[13px] font-bold ${isActive ? roleColor : "text-[#5b728a]/70"}`}>
          {roleLabel}
        </span>
      </td>

      {/* Phòng ban */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        <span className={`text-[13px] font-medium ${isActive ? "text-[#1e3a5f]" : "text-[#5b728a]/70"}`}>
          {departmentName ?? <span className="text-[#5b728a]/50 italic text-xs">—</span>}
        </span>
      </td>

      {/* Trạng thái */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-2xs font-bold whitespace-nowrap ${
            isActive
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
              : "bg-rose-50 text-rose-600 border border-rose-200/80"
          }`}
        >
          {isActive ? "Hoạt động" : "Đã khóa"}
        </span>
      </td>

      {/* Thao tác — luôn hiển thị */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        <div className="flex items-center gap-1">
          {/* Chỉnh sửa */}
          <button
            onClick={onEdit}
            className="p-1.5 text-[#5b728a] hover:text-[#0052cc] hover:bg-[#eff8ff] rounded-lg transition-all cursor-pointer"
            title="Chỉnh sửa"
          >
            <Pencil size={15} />
          </button>

          {/* Khóa / Mở khóa */}
          <button
            onClick={onToggleStatus}
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
              isActive
                ? "text-[#5b728a] hover:text-amber-600 hover:bg-amber-50"
                : "text-amber-500 hover:text-emerald-600 hover:bg-emerald-50"
            }`}
            title={isActive ? "Khóa tài khoản" : "Mở khóa tài khoản"}
          >
            {isActive ? <LockKeyhole size={15} /> : <LockKeyholeOpen size={15} />}
          </button>
        </div>
      </td>
    </tr>
  );
}
