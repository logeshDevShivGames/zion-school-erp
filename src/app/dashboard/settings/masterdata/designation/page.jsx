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

const initialDesignations = [
  { designation: "TEACHER", id: "DESG1", createdAt: "2025-10-13" },
  { designation: "VICE - PRINCIPAL", id: "DESG2", createdAt: "2025-10-13" },
  { designation: "P.E.T TEACHER", id: "DESG3", createdAt: "2025-10-13" },
  { designation: "PRINCIPAL", id: "DESG4", createdAt: "2025-10-13" },
  { designation: "ACCOUNTANT", id: "DESG5", createdAt: "2025-10-13" },
  { designation: "NON-TEACHING", id: "DESG6", createdAt: "2025-10-13" },
];

const DesignationPage = () => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");
  const [designationList, setDesignationList] = useState([]);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSelected, setCurrentSelected] = useState({});

  const clearFilters = () => setSearchQuery("");

  useEffect(() => {
    getDesignationList();
  }, []);

  async function getDesignationList() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("api/academic/read-designation");
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        setDesignationList(result);
      } else {
        throw new Error("designation response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));
      console.error("Error fetching designations:", err);
    }
  }

  const filteredData = useMemo(() => {
    return designationList.filter((item) =>
      item.designation_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [designationList, searchQuery]);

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
      `Are you sure you want to delete Designation "${data?.designation_name}"?`
    );

    if (!confirmDelete) return;
    try {
      await deleteData(data?.designation_id);
      await getDesignationList();
    } catch (error) {
      console.error("Error deleting transport:", error);
    }
  };

  async function deleteData(data) {
    try {
      const response = await post("api/academic/delete-designation", {
        designation_id: data,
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

  return (
    <div>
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
              placeholder="e.g. PRINCIPAL"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 mb-4">
        <div className="flex items-center justify-between flex-col sm:flex-row p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Designation List
          </h2>
          <div className="flex justify-between w-full sm:w-auto items-center gap-2 text-sm text-gray-600">
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" />
              Add Designation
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
                  Designation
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
                <tr key={data.designation_id}>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {(currentPage - 1) * perPage + index + 1}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {data.designation_name}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {data.designation_id}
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
        <DesignationModal
          isOpen={isModalOpen}
          selectedData={currentSelected}
          onClose={() => {
            setIsModalOpen(false);
            setCurrentSelected({});
            getDesignationList();
          }}
        />
      )}
    </div>
  );
};

export default DesignationPage;

function DesignationModal({ isOpen, selectedData, onClose }) {
  const [formData, setFormData] = useState({
    designation: "",
    id: selectedData?.designation_id || "",
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    if (selectedData?.designation_id) {
      getDesignationData(selectedData?.designation_id);
    }
  }, [selectedData]);

  async function getDesignationData(data) {
    try {
      const response = await post("api/academic/read-single-designation", {
        designation_id: data,
      });
      if (response.status) {
        const responseData = response?.result[0];
        setFormData({
          designation: responseData?.designation_name,
          id: responseData?.designation_id,
        });
      } else {
        toast.error(response?.message || "Unable to fetch designation");
      }
    } catch (err) {
      console.error("Error fetching designation:", err);
      toast.error("Something went wrong.");
    }
  }

  const handleEditSave = async () => {
    const { designation, id } = formData;

    if (!designation) {
      toast.error("⚠️ Please fill all required fields.");
      return;
    }

    try {
      const response = await post("/api/academic/update-designation", {
        designation_name: designation,
        designation_id: id,
      });

      if (response.status) {
        toast.success(response.message);
        onClose();
      } else {
        toast.error(response.message || "Update failed");
      }
    } catch (err) {
      console.error("Update error:", err);
      toast.error("Update failed.");
    }
  };

  const handleSave = async () => {
    const { designation } = formData;

    if (!designation) {
      toast.error("⚠️ Please fill all required fields.");
      return;
    }

    try {
      const response = await post("/api/academic/create-designation", {
        designation_name: designation,
      });

      if (response.status) {
        toast.success(response.message);
        onClose();
      } else {
        toast.error(response.message || "Creation failed");
      }
    } catch (err) {
      console.error("Creation error:", err);
      toast.error("Creation failed.");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    selectedData?.designation_id ? handleEditSave() : handleSave();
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
            {selectedData?.designation_id
              ? "Edit Designation"
              : "Add Designation"}
          </h2>
          <button onClick={onClose} aria-label="Close modal">
            <IoClose size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <FormField id="designation" label="Designation Name">
            <TextInput
              id="designation"
              placeholder="e.g. PRINCIPAL"
              value={formData.designation}
              onChange={(e) => handleChange("designation", e.target.value)}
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
