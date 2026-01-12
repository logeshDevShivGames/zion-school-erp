"use client";
import React, { useState, useEffect, useMemo } from "react";
import { useDispatch } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import { post } from "@/lib/apiClient";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import Pagination from "@/components/Pagination";
import toast from "react-hot-toast";
import { Edit, Trash2, Plus } from "lucide-react";
import { IoClose } from "react-icons/io5";

const initialDepartments = [
  { name: "Chemistry", id: "DEPT1", createdAt: "2025-10-13" },
  { name: "Physics", id: "DEPT2", createdAt: "2025-10-13" },
  { name: "Tamil", id: "DEPT3", createdAt: "2025-10-13" },
  { name: "English", id: "DEPT4", createdAt: "2025-10-13" },
  { name: "Mathematics", id: "DEPT5", createdAt: "2025-10-13" },
  { name: "Science", id: "DEPT6", createdAt: "2025-10-13" },
  { name: "Social Science", id: "DEPT7", createdAt: "2025-10-13" },
  { name: "Biology", id: "DEPT8", createdAt: "2025-10-13" },
  { name: "Hindi", id: "DEPT9", createdAt: "2025-10-13" },
  { name: "Economics", id: "DEPT10", createdAt: "2025-10-13" },
  { name: "Physical", id: "DEPT11", createdAt: "2025-10-13" },
  { name: "Sweeper", id: "DEPT12", createdAt: "2025-10-13" },
  { name: "Care Taker", id: "DEPT13", createdAt: "2025-10-13" },
  { name: "Security", id: "DEPT14", createdAt: "2025-10-13" },
];

const DepartmentPage = () => {
  const dispatch = useDispatch();

  const [searchQuery, setSearchQuery] = useState("");
  const [departmentList, setDepartmentList] = useState(initialDepartments);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSelected, setCurrentSelected] = useState({});

  const clearFilters = () => setSearchQuery("");

  useEffect(() => {
    getDepartmentList();
  }, []);

  async function getDepartmentList() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/academic/read-department");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        setDepartmentList(result);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  const filteredData = useMemo(() => {
    return departmentList.filter((dept) =>
      dept?.department_name?.toLowerCase().includes(searchQuery?.toLowerCase())
    );
  }, [departmentList, searchQuery]);

  const totalPages = Math.ceil(filteredData.length / perPage);

  const paginatedData = filteredData.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const handleEdit = (data) => {
    setCurrentSelected(data);
    setIsModalOpen(true);
  };

  const handleDelete = async (data) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete Department "${data?.department_name}"?`
    );

    if (!confirmDelete) return;
    try {
      await deleteData(data?.department_id);
      await getDepartmentList();
    } catch (error) {
      console.error("Error deleting transport:", error);
    }
  };

  async function deleteData(data) {
    try {
      const response = await post("api/academic/delete-department", {
        department_id: data,
      });

      if (response.status) {
        const result = response.result;
        // setTransport(result);
        toast.success(response?.message);
      } else {
        toast.success(response?.message);

        throw new Error("Login response invalid");
      }
    } catch (err) {
      toast.success(response?.err);

      console.error("Error fetching transport:", err);
    }
  }

  //   const handleSave = (data) => {
  //     if (currentSelected?.id) {
  //       // Edit
  //       setDepartmentList((prev) =>
  //         prev.map((item) => (item.id === currentSelected.id ? data : item))
  //       );
  //     } else {
  //       // Add
  //       const newData = {
  //         ...data,
  //         id: `DEPT${Math.floor(Math.random() * 10000)}`,
  //         createdAt: new Date().toISOString().split("T")[0],
  //       };
  //       setDepartmentList((prev) => [...prev, newData]);
  //     }
  //     setIsModalOpen(false);
  //     setCurrentSelected({});
  //   };

  return (
    <div>
      {/* Filter Card */}
      <div className="bg-white rounded-xl p-4 my-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
          <Button
            onClick={clearFilters}
            textColor="text-blue-600 hover:text-blue-800 text-sm font-medium"
            bgColor="bg-transparent">
            Clear All
          </Button>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,_minmax(266px,_1fr))] gap-4 mb-4">
          <FormField id="search" label="Search">
            <TextInput
              id="search"
              placeholder="e.g. Physics"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>
        </div>
      </div>

      {/* Department Table */}
      <div className="bg-white rounded-lg border border-gray-200 mb-4">
        <div className="flex items-center justify-between flex-col sm:flex-row p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Department List
          </h2>
          <div className="flex justify-between w-full sm:w-auto items-center gap-2 text-sm text-gray-600">
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" />
              Add Department
            </Button>
            <div>
              Showing {(currentPage - 1) * perPage + 1}-
              {Math.min(currentPage * perPage, filteredData.length)} of{" "}
              {filteredData.length}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  S.No
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Department Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedData.map((data, index) => (
                <tr key={data.department_id}>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {(currentPage - 1) * perPage + index + 1}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {data.department_name}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {data.department_id}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => handleEdit(data)}
                        bgColor="bg-transparent"
                        textColor="text-gray-600"
                        className="!p-1 hover:bg-gray-100 rounded">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleDelete(data)}
                        bgColor="bg-transparent"
                        textColor="text-red-600"
                        className="!p-1 hover:bg-red-50 rounded">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedData.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-gray-500">
                    No data found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          perPage={perPage}
          setPerPage={setPerPage}
        />
      </div>

      {isModalOpen && (
        <DepartmentModal
          isOpen={isModalOpen}
          selectedData={currentSelected}
          onClose={() => {
            setIsModalOpen(false);
            setCurrentSelected({});
            getDepartmentList();
          }}
        />
      )}
    </div>
  );
};

export default DepartmentPage;

function DepartmentModal({ isOpen, selectedData, onClose }) {
  const [formData, setFormData] = useState({
    department: "",
    id: selectedData?.department_id || "",
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    if (selectedData?.department_id) {
      getDepartmentData(selectedData?.department_id);
    }
  }, [selectedData]);

  async function getDepartmentData(data) {
    console.log("hi");

    try {
      const response = await post("api/academic/read-single-department", {
        department_id: data,
      });
      console.log(response);
      if (response.status) {
        const responseData = response?.result[0];

        setFormData({
          department: responseData?.department_name,
          id: responseData?.department_id,
        });

        // toast.success(response?.message);
      } else {
        toast.success(response?.message);
        throw new Error("Login response invalid");
      }
    } catch (err) {
      toast.success(response?.err);

      console.error("Error fetching transport:", err);
    }
  }

  const handleEditSave = async () => {
    const { department, id } = formData;

    if (!department) {
      toast.error("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post("/api/academic/update-department", {
        department_name: department,
        department_id: id,
      });

      console.log(response);

      const { status: apiStatus, message } = response;

      if (apiStatus && message) {
        toast.success(message);
        onClose();
        resetForm();
      } else {
        toast.error(message);

        throw new Error("Login response invalid");
      }
    } catch (err) {
      console.error("Login error:", err);
      toast.error(err?.response?.data?.message);
    }
  };

  const handleSave = async () => {
    const { department } = formData;

    if (!department) {
      return toast.error("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post("/api/academic/create-department", {
        department_name: department,
      });

      console.log(response);

      const { status: apiStatus, message } = response;

      if (apiStatus && message) {
        toast.success(message);
        onClose();
        resetForm();
      } else {
        toast.error(message);

        throw new Error("Login response invalid");
      }
    } catch (err) {
      console.error("Login error:", err);
      toast.error(err?.response?.data?.message);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    selectedData?.department_id ? handleEditSave() : handleSave();
  };

  const resetForm = () => {
    setFormData({
      name: "",
    });
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-[1000] bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fadeIn">
        <div className="flex justify-between items-center pb-3">
          <h2 className="text-lg font-semibold text-gray-900">
            {selectedData?.department_id ? "Edit Department" : "Add Department"}
          </h2>
          <button onClick={onClose} aria-label="Close modal">
            <IoClose size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <FormField id="department" label="Department Name">
            <TextInput
              id="department"
              placeholder="e.g. Physics"
              value={formData.department}
              onChange={(e) => handleChange("department", e.target.value)}
            />
          </FormField>

          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              onClick={onClose}
              className="border border-gray-300 text-gray-600 hover:bg-gray-100 w-24"
              bgColor="bg-white text-black"
              textColor="text-gray-600">
              Cancel
            </Button>
            <Button
              type="submit"
              bgColor=" bg-blue-600 hover:bg-blue-700"
              className="w-24">
              Save
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
