"use client";
import React, { useEffect, useState, useMemo } from "react";
import { Users, Plus, Edit, Trash2 } from "lucide-react";
import { post } from "@/lib/apiClient";
import { useDispatch } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import { letterColorMap } from "@/constants/letterColorMap";
import AddUser from "@/widgets/AddUser";
import { StatsCard } from "@/widgets/StatsCard";
import { FaBus } from "react-icons/fa";
import { HiMiniUserGroup } from "react-icons/hi2";
import { MdOutlineAccessTimeFilled } from "react-icons/md";
import { IoIosWarning } from "react-icons/io";
import { FaUserTie } from "react-icons/fa";
import { FaUserShield } from "react-icons/fa6";
import { FaUserLarge } from "react-icons/fa6";
import Pagination from "@/components/Pagination";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import SelectInput from "@/components/ui/SelectInput";
import Button from "@/components/ui/Button";

const roles = [
  { name: "admin", value: "admin" },
  { name: "superadmin", value: "superadmin" },
  { name: "moderator", value: "moderator" },
];

const page = () => {
  const dispatch = useDispatch();

  const [users, setUsers] = useState([]);
  const [isUserOpen, setIsUserOpen] = useState(false);
  const [currentSelectedUser, setCurrentSelectedUser] = useState({});
  const [filters, setFilters] = useState({ name: "", roles: "All", trip: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const handleSaveUser = () => {
    getUserDetails();
  };

  const handleEditUser = (data) => {
    setCurrentSelectedUser(data);
    setIsUserOpen(true);
  };

  useEffect(() => {
    getUserDetails();
  }, []);

  async function getUserDetails() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/user/read-user");
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // console.log(result);
        const getInitials = (name) => {
          if (!name) return "";
          const parts = name.trim().split(" ");
          const initials = parts[0]?.[0] || "";
          const secondInitial = parts[1]?.[0] || "";
          return (initials + secondInitial).toUpperCase();
        };

        const getBgColorFromInitial = (name) => {
          const initial = name?.trim()?.charAt(0)?.toUpperCase();
          return letterColorMap[initial] || "bg-gray-500";
        };

        const enrichedPaginated = result.map((item) => ({
          ...item,
          initials: getInitials(item.username),
          bgColor: getBgColorFromInitial(item.username),
        }));
        setUsers(enrichedPaginated);
      } else {
        throw new Error("user response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching user:", err);
    }
  }

  const getRoleBadge = (role) => {
    const roleColors = {
      superadmin: "bg-red-100 text-red-800",
      admin: "bg-green-100 text-green-800",
    };

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded ${
          roleColors[role] || "bg-gray-100 text-gray-800"
        }`}>
        {role}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded ${
          status === "active"
            ? "bg-green-100 text-green-800"
            : "bg-red-100 text-red-800"
        }`}>
        {status}
      </span>
    );
  };

  const filteredUsers = useMemo(() => {
    const filtered = users.filter((s) => {
      const matchRole = filters.roles === "All" || s.role === filters.roles;

      const matchSearch =
        searchQuery.trim() === "" ||
        String(s.username || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        String(s.admission_no || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      return matchRole && matchSearch;
    });

    return filtered;
  }, [filters, users, searchQuery]);

  const totalPages = Math.ceil(filteredUsers.length / perPage);

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const clearAllFilters = () => {
    setFilters({ roles: "All" });
    setSearchQuery("");
    setCurrentPage(1);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({ ...prev, [filterType]: value }));
    setCurrentPage(1);
  };

  return (
    <div className="flex w-full h-full flex-col mx-auto bg-[#F5F8FF] pb-[10px] ">
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-4 md:gap-6 ">
        <StatsCard
          title={"Total Users"}
          value={users.length || 0}
          icon={<HiMiniUserGroup size={25} color="rgba(5,150,105)" />}
          iconColor="text-[rgba(5,150,105)]"
          iconBg={"bg-[rgba(220,252,231)]"}
          // change={"Currently running"}
          changeColor="text-[rgba(5,150,105)]"
        />
        <StatsCard
          title={"Super Admin"}
          value={users.filter((x) => x.role == "superadmin").length || 0}
          icon={<FaUserShield size={25} color="text-blue-600" />}
          iconColor={"text-blue-600"}
          iconBg={"bg-[rgba(219,234,254)]"}
          // change={"Daily average"}
          changeColor="text-blue-600"
        />
        <StatsCard
          title={"Admin"}
          value={users.filter((x) => x.role == "admin").length || 0}
          icon={<FaUserTie size={25} color="rgba(202,138,4)" />}
          iconColor="text-yellow-600"
          iconBg="bg-yellow-100"
          // change={"Need attention"}
          changeColor="text-yellow-600"
        />
        <StatsCard
          title={"Moderator"}
          value={users.filter((x) => x.role == "moderator").length}
          icon={<FaUserLarge size={25} color="rgba(220,38,38)" />}
          iconColor="text-[rgba(220,38,38)]"
          iconBg="bg-[rgba(254,226,256)]"
          // change={"Under service"}
          changeColor="text-[rgba(220,38,38)]"
        />
      </div>

      <div className="bg-white rounded-xl p-4 my-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
          <Button
            onClick={clearAllFilters}
            textColor="text-blue-600 hover:text-blue-800 text-sm font-medium"
            bgColor="bg-transparent">
            Clear All
          </Button>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,_minmax(266px,_1fr))] gap-4 mb-4">
          {/* Search */}
          <FormField id={"search"} label="User Name">
            <TextInput
              id="search"
              value={searchQuery}
              placeholder="Search by User name"
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>

          {/* Class Filter */}
          <FormField id={"roles"} label="Roles">
            <SelectInput
              name="roles"
              id="roles"
              value={filters?.roles}
              onChange={(e) => handleFilterChange("roles", e.target.value)}
              options={[
                { label: "All", value: "All" },
                ...roles.map((x) => ({
                  label: x.value,
                  value: x.value,
                })),
              ]}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>
        </div>
      </div>

      <div className="  bg-gray-50">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {/* Header */}

          <div className="flex items-center justify-between flex-col gap-1 sm:flex-row p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              {" "}
              User Management ({filteredUsers.length})
            </h2>
            <div className="text-sm text-gray-600 flex sm:flex-row flex-row-reverse justify-between w-full sm:w-auto items-center gap-2">
              <Button onClick={() => setIsUserOpen(true)}>
                <Plus className="w-4 h-4" />
                Add User
              </Button>

              <div>
                Showing {(currentPage - 1) * perPage + 1}-
                {Math.min(currentPage * perPage, filteredUsers?.length)} of{" "}
                {filteredUsers?.length}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    id
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    phone number
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedUsers.map((user) => (
                  <tr key={user.user_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.user_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div
                          className={`w-10 h-10 rounded-full ${user.bgColor} flex items-center justify-center text-white text-sm font-semibold mr-3`}>
                          {user.initials}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {user.username}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getRoleBadge(user.role)}
                    </td>
                    {/*<td className="px-6 py-4">
                      <div className="text-sm text-gray-900 font-medium mb-1">
                        {user.permissions[0]}
                      </div>
                      <div className="text-sm text-gray-500">
                        {user.permissions[1]}
                      </div>
                    </td> */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.phone_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(user.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {/* <Button
                          onClick={() => handleOpenDrawer(transportData)}
                          textColor="text-blue-600"
                          bgColor="bg-transparent"
                          className="!p-1 hover:bg-blue-50 rounded">
                          <Eye className="w-4 h-4" />
                        </Button> */}
                        <Button
                          onClick={() => handleEditUser(user)}
                          textColor="text-gray-600"
                          bgColor="bg-transparent"
                          className="!p-1  hover:bg-gray-100 rounded">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleUserDelete(user)}
                          bgColor="bg-transparent"
                          textColor="text-red-600"
                          className="!p-1  hover:bg-red-50 rounded">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              perPage={perPage}
              setPerPage={setPerPage}
            />
          </div>
        </div>
      </div>

      {isUserOpen && (
        <AddUser
          isOpen={isUserOpen}
          userDetail={currentSelectedUser}
          onClose={() => {
            setIsUserOpen(false);
            setCurrentSelectedUser({});
          }}
          onSave={handleSaveUser}
        />
      )}
    </div>
  );
};

export default page;
