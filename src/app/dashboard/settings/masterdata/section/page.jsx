"use client";
import Pagination from "@/components/Pagination";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import { post } from "@/lib/apiClient";
import { setIsLoader } from "@/redux/slice";
import React, { useEffect, useState, useMemo } from "react";
import { useDispatch } from "react-redux";
import { Eye, Edit, Trash2, Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import SelectInput from "@/components/ui/SelectInput";
import { useSelector } from "react-redux";
import { IoClose } from "react-icons/io5";
import toast from "react-hot-toast";

const roles = [
  { value: "driver", label: "Driver" },
  { value: "attender", label: "Attender" },
  { value: "manager", label: "Manager" },
];
const status = [
  { value: "1", label: "Active" },
  { value: "0", label: "InActive" },
];

const page = () => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");
  const [classList, setClassList] = useState([]);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSelectedData, setCurrentSelectedData] = useState({});

  function clearAllFilters() {
    setSearchQuery("");
  }

  useEffect(() => {
    getSectionData();
  }, []);

  async function getSectionData() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("api/academic/read-section");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        setClassList(result);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  const filteredData = useMemo(() => {
    const filtered = classList.filter((s) => {
      const matchSearch =
        searchQuery.trim() === "" ||
        String(s.value || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      return matchSearch;
    });

    return filtered;
  }, [classList, searchQuery]);

  const totalPages = Math.ceil(filteredData.length / perPage);

  const paginatedData = filteredData.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  function handleEditData(data) {
    console.log("edit data", data);
    setCurrentSelectedData(data);
    setIsModalOpen(true);
  }

  const handleDeleteData = async (data) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete Section "${data?.value}"?`
    );

    if (!confirmDelete) return;
    try {
      await deleteData(data?.section_id);
      await getSectionData();
    } catch (error) {
      console.error("Error deleting transport:", error);
    }
  };

  async function deleteData(data) {
    try {
      const response = await post("api/academic/delete-section", {
        section_id: data,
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

  function handleSaveData() {
    getSectionData();
  }

  return (
    <div>
      {" "}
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

          <FormField id={"search"} label="Search">
            <TextInput
              id="search"
              value={searchQuery}
              placeholder="e.g. A or B"
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>
        </div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 mb-4">
        <div className="flex items-center justify-between flex-col gap-1 sm:flex-row p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Section Lists</h2>
          <div className="text-sm text-gray-600 flex sm:flex-row flex-row-reverse justify-between w-full sm:w-auto items-center gap-2">
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" />
              Add Sections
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
                  Sections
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
                <tr key={data.section_id} className="hover:bg-blue-50">
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {(currentPage - 1) * perPage + index + 1}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {data.value}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {data.section_id}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex space-x-2">
                      {/* <Button
                        onClick={() => handleOpenDrawer(transportData)}
                        textColor="text-blue-600"
                        bgColor="bg-transparent"
                        className="!p-1 hover:bg-blue-50 rounded">
                        <Eye className="w-4 h-4" />
                      </Button> */}
                      <Button
                        onClick={() => handleEditData(data)}
                        textColor="text-gray-600"
                        bgColor="bg-transparent"
                        className="!p-1  hover:bg-gray-100 rounded">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleDeleteData(data)}
                        bgColor="bg-transparent"
                        textColor="text-red-600"
                        className="!p-1  hover:bg-red-50 rounded">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedData.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-6 text-gray-500">
                    No Data found.
                  </td>
                </tr>
              )}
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
      {isModalOpen && (
        <AddClass
          isOpen={isModalOpen}
          selectedData={currentSelectedData}
          onClose={() => {
            setIsModalOpen(false);
            setCurrentSelectedData({});
          }}
          onSave={handleSaveData}
        />
      )}
    </div>
  );
};

export default page;

function AddClass({ isOpen, selectedData, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: "",
    id: selectedData?.section_id || "",
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      name: "",
    });
  };

  useEffect(() => {
    if (selectedData?.section_id) {
      getClass(selectedData?.section_id);
    }
  }, [selectedData]);

  async function getClass(data) {
    console.log("hi");

    try {
      const response = await post("/api/academic/read-single-section", {
        section_id: data,
      });
      console.log(response);
      if (response.status) {
        const responseData = response?.result[0];

        setFormData({
          name: responseData?.value,
          id: responseData?.section_id,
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
    const { name, id } = formData;

    if (!name) {
      toast.error("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post("/api/academic/update-section", {
        value: name,
        section_id: id,
      });

      console.log(response);

      const { status: apiStatus, message } = response;

      if (apiStatus && message) {
        toast.success(message);
        onSave(formData);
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
    const { name } = formData;

    if (!name) {
      return toast.error("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post("/api/academic/create-section", {
        value: name,
      });

      console.log(response);

      const { status: apiStatus, message } = response;

      if (apiStatus && message) {
        toast.success(message);
        onSave(formData);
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
    selectedData?.section_id ? handleEditSave() : handleSave();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-[1000] bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fadeIn">
        {/* Header */}
        <div className="flex justify-between items-center pb-3">
          <h2 className="text-lg font-semibold text-gray-900">
            {selectedData?.section_id
              ? "Edit New Sections"
              : "Add New Sections"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="text-gray-500 hover:text-gray-700 transition">
            <IoClose size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={(e) => handleSubmit(e)} className="mt-5 space-y-4">
          <FormField id={"name"} label="Section Name">
            <TextInput
              id="name"
              placeholder="Name"
              value={formData.name || ""}
              onChange={(e) => handleChange("name", e.target.value)}
            />
          </FormField>

          {/* Footer */}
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
