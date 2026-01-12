import React from "react";
import FormField from "../ui/FormField";
import TextInput from "../ui/TextInput";
import SelectInput from "../ui/SelectInput";
import Button from "../ui/Button";

const TeacherFilters = ({
  filters,
  onFilterChange,
  onClearFilters,
  department,
  designation,
}) => {
  return (
    <div className="bg-white rounded-xl p-4 my-6 border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Filters</h2>

        <Button
          onClick={onClearFilters}
          textColor="text-blue-600 hover:text-blue-800 text-sm font-medium"
          bgColor="bg-transparent">
          Clear All
        </Button>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,_minmax(266px,_1fr))] gap-4 mb-4">
        {/* Class */}

        <FormField id={"search"} label="Search">
          <TextInput
            id="search"
            value={filters?.name}
            placeholder="Search by name"
            onChange={(e) => {
              onFilterChange("name", e.target.value);
            }}
            className="!bg-[#e9e9ed] !border-gray-300"
          />
        </FormField>

        <FormField id={"department"} label="Department">
          <SelectInput
            name="department"
            id="department"
            value={filters?.department}
            onChange={(e) => onFilterChange("department", e.target.value)}
            options={[
              { label: "All Departments", value: "All Departments" },
              ...department.map((x) => ({
                label: x.department_name,
                value: x.department_name,
              })),
            ]}
            className="!bg-[#e9e9ed] !border-gray-300"
          />
        </FormField>

        {/* Section */}
        <FormField id={"designation"} label="Designation">
          <SelectInput
            name="designation"
            id="designation"
            value={filters?.designation}
            onChange={(e) => onFilterChange("designation", e.target.value)}
            options={[
              { label: "All Designation", value: "All Designation" },
              ...designation.map((x) => ({
                label: x.designation_name,
                value: x.designation_name,
              })),
            ]}
            className="!bg-[#e9e9ed] !border-gray-300"
          />
        </FormField>

        {/* Work */}
        {/* <FormField id={"work"} label="Work">
          <SelectInput
            name="work"
            id="work"
            value={filters?.work}
            onChange={(e) => onFilterChange("work", e.target.value)}
            options={[
              { label: "All Works", value: "All Works" },
              ...[
                { name: "teaching", value: "teaching" },
                { name: "non-teaching", value: "non-teaching" },
              ].map((x) => ({
                label: x.name,
                value: x.value,
              })),
            ]}
            className="!bg-[#e9e9ed] !border-gray-300"
          />
        </FormField> */}
      </div>
    </div>
  );
};

export default TeacherFilters;
