"use client";
import React, { useEffect, useMemo, useState } from "react";
import { X, Search } from "lucide-react";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import SelectInput from "@/components/ui/SelectInput";
import Button from "@/components/ui/Button";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { IoClose } from "react-icons/io5";
import ModalWrapper from "./ModalWrapper";

const AddGroupMember = ({
  isOpen,
  onClose,
  selectedMembers,
  onMembersChange,
  studentsData,
  staffData,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    standard: "",
    section: "",
  });
  const [tempSelectedMembers, setTempSelectedMembers] = useState([]);

  const standards = useSelector((state) => state.common.standards);
  const sections = useSelector((state) => state.common.sections);

  // Initialize temp selected members when modal opens
  useEffect(() => {
    if (isOpen) {
      setTempSelectedMembers([...selectedMembers]);
    }
  }, [isOpen, selectedMembers]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  // Function to add all students from selected standard and section
  const addAllStudentsByFilter = () => {
    if (!filters.standard) {
      toast.error("Please select a standard first");
      return;
    }

    const studentsToAdd = studentsData.filter((student) => {
      const matchesStandard = student.standard_value === filters.standard;
      const matchesSection =
        !filters.section || student.section_value === filters.section;
      console.log("okg", student.section_value, filters.section);

      return matchesStandard && matchesSection;
    });

    if (studentsToAdd.length === 0) {
      toast.error(
        `No students found in ${filters.standard}${
          filters.section ? ` - ${filters.section}` : ""
        }`
      );
      return;
    }

    const newMembers = studentsToAdd
      .filter(
        (student) =>
          !tempSelectedMembers.some(
            (selected) => selected.uniqueId === `student_${student.student_id}`
          )
      )
      .map((student) => ({
        ...student,
        type: "Students",
      }));

    if (newMembers.length === 0) {
      toast.error("All students from this criteria are already selected");
      return;
    }

    setTempSelectedMembers((prev) => [...prev, ...newMembers]);
    // toast.success(
    //   `Added ${newMembers.length} student(s) from ${filters.standard}${
    //     filters.section ? ` - ${filters.section}` : ""
    //   }`
    // );
  };

  // Combine and filter data based on search query
  const filteredData = useMemo(() => {
    const allData = [
      ...studentsData.map((item) => ({
        ...item,
        type: "Students",
        uniqueId: `student_${item.student_id}`,
        displayId: item.admission_no,
        classInfo: item.standard_value
          ? `${item.standard_value} - ${item.section_value}`
          : null,
      })),
      ...staffData.map((item) => ({
        ...item,
        type: "Staff",
        uniqueId: `staff_${item.teacher_id}`,
        displayId: item.emp_no,
        classInfo: null,
      })),
    ];

    return allData.filter((item) => {
      const name = item.full_name || "";
      const searchLower = searchQuery.toLowerCase();

      return (
        searchQuery.trim() === "" ||
        name.toLowerCase().includes(searchLower) ||
        (item.admission_no &&
          item.admission_no.toString().includes(searchQuery)) ||
        (item.emp_no && item.emp_no.toString().includes(searchQuery))
      );
    });
  }, [studentsData, staffData, searchQuery]);

  const handleAddMember = (member) => {
    const isAlreadySelected = tempSelectedMembers.some(
      (selected) => selected.uniqueId === member.uniqueId
    );

    if (!isAlreadySelected) {
      const memberData = {
        id: member.type === "Students" ? member.student_id : member.teacher_id,

        type: member.type,
      };
      setTempSelectedMembers((prev) => [memberData, ...prev]);
      toast.success(`Added ${member.full_name}`);
    } else {
      toast.error("Member already selected");
    }
  };

  const handleRemoveMember = (uniqueId) => {
    setTempSelectedMembers((prev) =>
      prev.filter((member) => member.uniqueId !== uniqueId)
    );
  };

  const handleSave = () => {
    onMembersChange(tempSelectedMembers);
    onClose();
  };

  const handleCancel = () => {
    setTempSelectedMembers([...selectedMembers]); // Reset to original
    onClose();
  };

  const getMemberBadge = (type) => {
    if (type === "Students") {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 border border-blue-200">
          Student
        </span>
      );
    } else {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800 border border-green-200">
          Staff
        </span>
      );
    }
  };

  if (!isOpen) return null;

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={"Add Group Members"}
      width="w-5/6 md:w-4/6">
      {/* Modal Body - Split into two columns */}
      <div className="flex flex-1 overflow-hidden h-[calc(100dvh-20rem)]">
        {/* Left Column - Search and Selection */}
        <div className="w-1/2 border-r border-gray-300 p-6 overflow-y-auto">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Quick Selection Filters
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <FormField id="standard" label="Standard">
                <SelectInput
                  name="standard"
                  id="standard"
                  value={filters.standard}
                  onChange={(e) =>
                    handleFilterChange("standard", e.target.value)
                  }
                  options={[
                    { label: "Select Class", value: "" },
                    ...standards.map((x) => ({
                      label: x.value,
                      value: x.value,
                    })),
                  ]}
                />
              </FormField>

              <FormField id="section" label="Section">
                <SelectInput
                  name="section"
                  id="section"
                  value={filters.section}
                  onChange={(e) =>
                    handleFilterChange("section", e.target.value)
                  }
                  options={[
                    { label: "Select Section", value: "" },
                    ...sections.map((x) => ({
                      label: x.value,
                      value: x.value,
                    })),
                  ]}
                />
              </FormField>
            </div>

            <div className="mb-4">
              <Button
                onClick={addAllStudentsByFilter}
                disabled={!filters.standard}
                className="w-full">
                Add All {filters.standard}
                {filters.section ? ` - ${filters.section}` : ""} Students
              </Button>
            </div>

            {/* Search Section */}
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Search Members Manually
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <FormField id="search" label="Search Students & Staff">
                  <div className="relative">
                    <TextInput
                      id="search"
                      placeholder="Search by name, admission no, employee ID..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  </div>
                </FormField>
              </div>
            </div>
          </div>

          {/* Search Results */}
          {searchQuery && (
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Search Results ({filteredData.length})
              </h3>

              <div className="space-y-2 max-h-80 overflow-y-auto">
                {filteredData.length > 0 ? (
                  filteredData.map((item) => {
                    const isSelected = tempSelectedMembers.some(
                      (selected) => selected.uniqueId === item.uniqueId
                    );

                    return (
                      <div
                        key={item.uniqueId}
                        onClick={() => !isSelected && handleAddMember(item)}
                        className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${
                          isSelected
                            ? "bg-blue-50 border-blue-300"
                            : "bg-white hover:bg-gray-50 border-gray-200"
                        }`}>
                        <div className="flex items-center gap-3 flex-1">
                          <img
                            src={item.photo_url}
                            alt={item.full_name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium text-gray-900 truncate text-sm">
                                {item.full_name}
                              </p>
                              {getMemberBadge(item.type)}
                            </div>

                            <div className="text-xs text-gray-600 truncate">
                              {item.type === "Students" ? (
                                <>
                                  <span>Admission: {item.admission_no}</span>
                                  {item.classInfo && (
                                    <span> • Class: {item.classInfo}</span>
                                  )}
                                </>
                              ) : (
                                <>
                                  <span>Emp No: {item.emp_no}</span>
                                  {item.designation && (
                                    <span> • {item.designation}</span>
                                  )}
                                  {item.department && (
                                    <span> ({item.department})</span>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isSelected ? (
                            <span className="text-green-600 text-xs font-medium bg-green-50 px-2 py-1 rounded">
                              Selected
                            </span>
                          ) : (
                            <button className="text-blue-600 hover:text-blue-800 text-xs font-medium">
                              Select
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-4 border bg-white text-gray-500 rounded-lg">
                    No members found matching your search
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Selected Members Preview */}
        <div className="w-1/2 p-6 overflow-y-auto">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">
            Selected Members ({tempSelectedMembers.length})
          </h3>

          {tempSelectedMembers.length > 0 ? (
            <div className="space-y-3">
              {tempSelectedMembers.map((member) => (
                <div
                  key={member.student_id}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-white">
                  <div className="flex items-center gap-3 flex-1">
                    <img
                      src={member.photo_url}
                      alt={member.full_name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-gray-900 truncate">
                          {member.full_name}
                        </p>
                        {getMemberBadge(member.type)}
                      </div>
                      <div className="text-xs text-gray-600 truncate">
                        {member.type === "Students" ? (
                          <>
                            <span>Admission: {member.displayId}</span>
                            {member.classInfo && (
                              <span> • Class: {member.classInfo}</span>
                            )}
                          </>
                        ) : (
                          <>
                            <span>Emp No: {member.displayId}</span>
                            {member.designation && (
                              <span> • {member.designation}</span>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveMember(member.uniqueId)}
                    className="text-red-500 hover:text-red-700 transition-colors p-1">
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                <Search className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium mb-1">
                No members selected yet
              </p>
              <p className="text-gray-400 text-sm">
                Search and select members from the left panel
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Footer */}
      <div className="flex justify-end gap-3 p-6 ">
        <Button
          type="button"
          onClick={handleCancel}
          className="border border-gray-300 text-gray-600 hover:bg-gray-100 w-30"
          bgColor="bg-white text-black"
          textColor="text-gray-600">
          Cancel
        </Button>
        <Button
          type="button"
          onClick={handleSave}
          bgColor="bg-primary-from hover:bg-primary-to"
          className="w-30"
          disabled={tempSelectedMembers.length === 0}>
          Add ({tempSelectedMembers.length})
        </Button>
      </div>
    </ModalWrapper>
  );
};

export default AddGroupMember;
