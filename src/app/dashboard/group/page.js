"use client";
import React, { useEffect, useState, useMemo } from "react";
import { Users, Plus, Edit, Trash2, Eye } from "lucide-react";
import { post } from "@/lib/apiClient";
import { useDispatch, useSelector } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import toast from "react-hot-toast";
import { letterColorMap } from "@/constants/letterColorMap";
// import AddGroup from "@/widgets/AddGroup";
import { StatsCard } from "@/widgets/StatsCard";
import { HiMiniUserGroup } from "react-icons/hi2";
import { FaUserShield } from "react-icons/fa";
import { FaUserTie } from "react-icons/fa";
import { FaUserLarge } from "react-icons/fa6";
import IndividualDetailsDrawer from "@/components/IndividualDetailsDrawer/IndividualDetailsDrawer";
import Pagination from "@/components/Pagination";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import SelectInput from "@/components/ui/SelectInput";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";

const Page = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [groups, setGroups] = useState([]);

  const [filters, setFilters] = useState({
    name: "",
    description: "",
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const handleEditGroup = (data) => {
    router.push(`/dashboard/group/create?id=${data.group_id}`);
  };

  useEffect(() => {
    getGroupDetails();
  }, []);

  async function getGroupDetails() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/group/read-all-groups");
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;

        const getInitials = (name) => {
          if (!name) return "GP";
          const parts = name.trim().split(" ");
          const initials = parts[0]?.[0] || "";
          const secondInitial = parts[1]?.[0] || "";
          return (initials + secondInitial).toUpperCase() || "GP";
        };

        const getBgColorFromInitial = (name) => {
          const initial = name?.trim()?.charAt(0)?.toUpperCase();
          return letterColorMap[initial] || "bg-blue-500";
        };

        const enrichedGroups = result.map((item) => ({
          ...item,
          initials: getInitials(item.group_name),
          bgColor: getBgColorFromInitial(item.group_name),
        }));

        setGroups(enrichedGroups);
      } else {
        throw new Error("Group response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));
      console.error("Error fetching groups:", err);
    }
  }

  const statsCardData = [
    {
      title: "Total Groups",
      value: groups.length || 0,
      icon: <HiMiniUserGroup size={25} color="rgba(5,150,105)" />,
      iconColor: "text-[rgba(5,150,105)]",
      iconBg: "bg-[rgba(220,252,231)]",
    },
    {
      title: "Active Groups",
      value: groups.filter((x) => x.status === "active").length || 0,
      icon: <FaUserShield size={25} color="rgb(37, 99, 235)" />,
      iconColor: "text-blue-600",
      iconBg: "bg-[rgba(219,234,254)]",
    },
    {
      title: "Inactive Groups",
      value: groups.filter((x) => x.status === "inactive").length || 0,
      icon: <FaUserTie size={25} color="rgba(202,138,4)" />,
      iconColor: "text-yellow-600",
      iconBg: "bg-yellow-100",
    },
    {
      title: "Recent Groups",
      value:
        groups.filter((x) => {
          const createdDate = new Date(x.created_at);
          const oneWeekAgo = new Date();
          oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
          return createdDate > oneWeekAgo;
        }).length || 0,
      icon: <FaUserLarge size={25} color="rgba(147,51,234)" />,
      iconColor: "text-[rgba(147,51,234)]",
      iconBg: "bg-[rgba(243,232,255)]",
    },
  ];

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilters({
      name: "",
      description: "",
    });
    setSearchQuery("");
    setCurrentPage(1);
  };

  const filteredGroups = useMemo(() => {
    const filtered = groups.filter((group) => {
      const matchName =
        filters.name === "" ||
        String(group.group_name || "")
          .toLowerCase()
          .includes(filters.name.toLowerCase());

      const matchDescription =
        filters.description === "" ||
        String(group.description || "")
          .toLowerCase()
          .includes(filters.description.toLowerCase());

      const matchSearch =
        searchQuery.trim() === "" ||
        String(group.group_name || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        String(group.description || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        String(group.group_id || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      return matchName && matchDescription && matchSearch;
    });

    return filtered;
  }, [filters, groups, searchQuery]);

  const totalPages = Math.ceil(filteredGroups.length / perPage);

  const paginatedGroups = filteredGroups.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const getStatusBadge = (status) => {
    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded ${
          status === "active"
            ? "bg-green-100 text-green-800"
            : "bg-red-100 text-red-800"
        }`}>
        {status || "inactive"}
      </span>
    );
  };

  const handleGroupDelete = async (data) => {
    try {
      await deleteGroup(data?.group_id);
      await getGroupDetails();
    } catch (error) {
      console.error("Error deleting group:", error);
    }
  };

  async function deleteGroup(groupId) {
    try {
      const response = await post(
        "/api/group/delete-group-with-group-members",
        {
          group_id: groupId,
        }
      );

      if (response.status) {
        toast.success(response?.message);
      } else {
        toast.error(response?.message || "Failed to delete group");
      }
    } catch (err) {
      toast.error("Error deleting group");
      console.error("Error deleting group:", err);
    }
  }

  return (
    <div className="flex w-full flex-col mx-auto bg-[#F5F8FF] pb-[10px] ">
      {/* <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-4 md:gap-6 ">
        {statsCardData.map((stat, index) => (
          <StatsCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            iconColor={stat.iconColor}
            iconBg={stat.iconBg}
          />
        ))}
      </div> */}

      <div className="bg-white rounded-xl p-4 mb-6 border border-gray-200 shadow-sm">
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
          <FormField id={"search"} label="Search">
            <TextInput
              id="search"
              value={searchQuery}
              placeholder="e.g. group name or description"
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>

          {/* Group Name Filter */}
          <FormField id={"name"} label="Group Name">
            <TextInput
              id="name"
              value={filters.name}
              placeholder="Filter by group name"
              onChange={(e) => handleFilterChange("name", e.target.value)}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>

          {/* Description Filter */}
          <FormField id={"description"} label="Description">
            <TextInput
              id="description"
              value={filters.description}
              placeholder="Filter by description"
              onChange={(e) =>
                handleFilterChange("description", e.target.value)
              }
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>
        </div>
      </div>

      {/* --- Groups Table --- */}
      <div className="bg-white rounded-lg border border-gray-200 ">
        <div className="flex items-center justify-between flex-col gap-1 sm:flex-row p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Group Management ({filteredGroups.length})
          </h2>
          <div className="text-sm text-gray-600 flex sm:flex-row flex-row-reverse justify-between w-full sm:w-auto items-center gap-2">
            <Button onClick={() => router.push("/dashboard/group/create")}>
              <Plus className="w-4 h-4" />
              Add Group
            </Button>

            <div>
              Showing {(currentPage - 1) * perPage + 1}-
              {Math.min(currentPage * perPage, filteredGroups.length)} of{" "}
              {filteredGroups.length}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Group
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Group ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th> */}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedGroups.map((group) => (
                <tr key={group.group_id} className="hover:bg-blue-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div
                        className={`w-10 h-10 rounded-full ${group.bgColor} flex items-center justify-center text-white text-sm font-semibold mr-3`}>
                        {group.initials}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {group.group_name}
                        </div>
                        {/* <div className="text-sm text-gray-500">
                          Created:{" "}
                          {new Date(group.created_at).toLocaleDateString(
                            "en-GB"
                          )}
                        </div> */}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {group.group_id}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div
                      className="max-w-xs truncate"
                      title={group.description}>
                      {group.description || "No description"}
                    </div>
                  </td>
                  {/* <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(group.status)}
                  </td> */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={() => handleEditGroup(group)}
                        textColor="text-gray-600"
                        bgColor="bg-transparent"
                        className="!p-1  hover:bg-gray-100 rounded">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleGroupDelete(group)}
                        bgColor="bg-transparent"
                        textColor="text-red-600"
                        className="!p-1  hover:bg-red-50 rounded">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedGroups.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-gray-500">
                    No groups found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}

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
  );
};

export default Page;
