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
import DateInput from "@/components/ui/DateInput";

const years = [
  {
    value: "2022 - 2023",
    academicyear_id: "AY2022",
    createdAt: "2025-10-13",
  },
  {
    value: "2023 - 2024",
    academicyear_id: "AY2023",
    createdAt: "2025-10-13",
  },
  {
    value: "2024 - 2025",
    academicyear_id: "AY2024",
    createdAt: "2025-10-13",
  },
  {
    value: "2025 - 2026",
    academicyear_id: "AY2025",
    createdAt: "2025-10-13",
  },
];

const page = () => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");
  const [academicYearList, setAcademicYearList] = useState([]);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSelectedData, setCurrentSelectedData] = useState({});

  function clearAllFilters() {
    setSearchQuery("");
  }

  useEffect(() => {
    getAcademicYearData();
  }, []);

  async function getAcademicYearData() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/academic/read-academicyear");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        setAcademicYearList(result);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  const filteredData = useMemo(() => {
    const filtered = academicYearList.filter((s) => {
      const matchSearch =
        searchQuery.trim() === "" ||
        String(s.display_name || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      return matchSearch;
    });

    return filtered;
  }, [academicYearList, searchQuery]);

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

  function handleSaveData() {
    getAcademicYearData();
  }

  const handleDeleteData = async (data) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete Academic "${data?.display_name}"?`
    );

    if (!confirmDelete) return;
    try {
      await deleteData(data?.academic_year_id);
      await getAcademicYearData();
    } catch (error) {
      console.error("Error deleting transport:", error);
    }
  };

  async function deleteData(data) {
    try {
      const response = await post("api/academic/delete-academicyear", {
        academic_year_id: data,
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
              placeholder="e.g. 2025 - 2026"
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
          <h2 className="text-lg font-semibold text-gray-900">
            Academic Year Lists
          </h2>
          <div className="text-sm text-gray-600 flex sm:flex-row flex-row-reverse justify-between w-full sm:w-auto items-center gap-2">
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" />
              Add Academic Year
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
                  Academic Year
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
                <tr key={data.academic_year_id} className="hover:bg-blue-50">
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {(currentPage - 1) * perPage + index + 1}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {data.display_name}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {data.academic_year_id}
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
    start: "",
    end: "",
    display_name: "",
    id: selectedData?.academic_year_id || "",
  });

  const handleChange = (field, value) => {
    const getYear = (date) => date?.split("-")[0];
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      if (updated.start && updated.end) {
        updated.display_name = `${getYear(updated.start)}-${getYear(
          updated.end
        )}`;
      } else {
        updated.display_name = "";
      }

      return updated;
    });
  };

  const resetForm = () => {
    setFormData({
      start: "",
      end: "",
      display_name: "",
      id: "",
    });
  };

  useEffect(() => {
    if (selectedData?.academic_year_id) {
      getAcademicYear(selectedData?.academic_year_id);
    }
  }, [selectedData]);

  const formatDateForInput = (date) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toISOString().split("T")[0];
  };

  async function getAcademicYear(data) {
    console.log("hi");

    try {
      const response = await post("api/academic/read-single-academicyear", {
        academic_year_id: data,
      });
      console.log(response);
      if (response.status) {
        const responseData = response?.result[0];

        setFormData({
          start: formatDateForInput(responseData?.start_date),
          end: formatDateForInput(responseData?.end_date),
          display_name: responseData?.display_name,
          id: responseData?.academic_year_id,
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
    const { start, end, display_name, id } = formData;

    if (!start || !end) {
      toast.error("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post("/api/academic/update-academicyear", {
        start_date: start,
        end_date: end,
        display_name: display_name,
        academic_year_id: id,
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
    const { start, end, display_name } = formData;

    if ((!start, !end, !display_name)) {
      return toast.error("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post("api/academic/create-academicyear", {
        start_date: start,
        end_date: end,
        display_name: display_name,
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
    selectedData?.academic_year_id ? handleEditSave() : handleSave();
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
            {selectedData?.academicyear_id
              ? "Edit Academic Year"
              : "Add Academic Year"}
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
          <FormField id={"start"} label="Start Year">
            <DateInput
              id="start"
              placeholder="eg. 2026"
              value={formData.start || ""}
              onChange={(e) => {
                const value = e.target.value;

                handleChange("start", value);
              }}
            />
          </FormField>
          <FormField id={"end"} label="End Year">
            <DateInput
              type="date"
              id="end"
              placeholder="eg. 2026"
              value={formData.end || ""}
              onChange={(e) => {
                const value = e.target.value;

                handleChange("end", value);
              }}
            />
          </FormField>
          <FormField id={"Display Name"} label="Display Year">
            <TextInput
              id="display_name"
              placeholder="eg. 2026"
              value={formData.display_name || ""}
              onChange={(e) => handleChange("display_name", e.target.value)}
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
