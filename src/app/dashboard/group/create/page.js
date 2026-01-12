"use client";
import Button from "@/components/ui/Button";
import React, { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import { useDispatch, useSelector } from "react-redux";
import { post } from "@/lib/apiClient";
import { setIsLoader } from "@/redux/slice";
import toast from "react-hot-toast";
import TextArea from "@/components/ui/TextArea";
import AddGroupMember from "@/widgets/AddGroupMemeber";
import { IoClose } from "react-icons/io5";
import { useRouter, useSearchParams } from "next/navigation";

const Page = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [studentsData, setStudentsData] = useState([]);
  const [staffData, setStaffData] = useState([]);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  console.log("id, id", id);
  useEffect(() => {
    getStudents();
    getStaff();
  }, []);
  useEffect(() => {
    if (id) {
      fetchGroupDetails();
    }
  }, [studentsData]);

  async function getStudents() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/student/read-all-student");
      dispatch(setIsLoader(false));

      if (response.status) {
        await setStudentsData(response.result || []);
      }
    } catch (err) {
      dispatch(setIsLoader(false));
      console.error("Error fetching students:", err);
    }
  }

  async function getStaff() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/teacher/read-all-teacher");
      dispatch(setIsLoader(false));

      if (response.status) {
        await setStaffData(response.result || []);
      }
    } catch (err) {
      dispatch(setIsLoader(false));
      console.error("Error fetching staff:", err);
    }
  }
  const fetchGroupDetails = async () => {
    try {
      dispatch(setIsLoader(true));
      const res = await post("/api/group/read-all-groups-members", {
        group_id: id,
      });
      dispatch(setIsLoader(false));

      if (res.status) {
        const group = res.result;
        console.log("students data", studentsData);
        setGroupName(group[0].group_name || "");
        setGroupDescription(group[0].description || "");

        const formattedMembers = group
          .map((member, index) => {
            const match = studentsData.find(
              (a) => a.student_id === member.student_id
            );
            console.log("match", match, member);
            if (!match) return null;

            return {
              type: "Students",
              ...match, // merge matched data
            };
          })
          .filter(Boolean);

        console.log("formatted memebers", formattedMembers);
        setSelectedMembers(formattedMembers);
      } else {
        toast.error("Failed to load group details");
      }
    } catch (err) {
      dispatch(setIsLoader(false));
      toast.error("Error loading group");
    }
  };

  const clearAll = () => {
    setGroupName("");
    setGroupDescription("");
    setSelectedMembers([]);
    setIsSearchActive(false);
  };

  const handleRemoveMember = (uniqueId) => {
    setSelectedMembers((prev) =>
      prev.filter((member) => member.uniqueId !== uniqueId)
    );
  };

  const handleUpdate = async () => {
    if (!groupName.trim()) {
      toast.error("Group name is required");
      return;
    }

    if (selectedMembers.length === 0) {
      toast.error("Please select at least one member");
      return;
    }

    const payload = {
      group_id: id,
      group_name: groupName.trim(),
      description: groupDescription.trim(),
      group_members: selectedMembers.map((m) => m.id),
    };

    try {
      dispatch(setIsLoader(true));
      const res = await post(
        "/api/group/update-group-with-group-members",
        payload
      );
      dispatch(setIsLoader(false));

      if (res.status) {
        toast.success(res.message || "Group updated successfully");
        router.push("/dashboard/group");
      } else {
        toast.error(res.message || "Update failed");
      }
    } catch (err) {
      dispatch(setIsLoader(false));
      toast.error("Error updating group");
    }
  };

  const handleSubmit = async () => {
    if (!groupName.trim()) {
      toast.error("Please enter a group name");
      return;
    }

    if (selectedMembers.length === 0) {
      toast.error("Please select at least one member");
      return;
    }

    const payload = {
      group_name: groupName.trim(),
      description: groupDescription.trim(),
      group_members: selectedMembers.map((member) => member.student_id),
    };

    console.log("Submitting:", payload);

    try {
      dispatch(setIsLoader(true));
      const response = await post("/api/group/create-groups", payload);
      dispatch(setIsLoader(false));

      if (response.status) {
        toast.success(response.message || "Group created successfully");
        router.push("/dashboard/group");
      } else {
        toast.error(response.message || "Failed to create group");
      }
    } catch (err) {
      dispatch(setIsLoader(false));
      console.error("Submission error:", err);
      toast.error("Error creating group");
    }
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

  return (
    <div className="flex w-full flex-col mx-auto">
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Create New Group
          </h2>
        </div>

        {/* Group Information Section */}
        <div className="p-6 border-b border-gray-200 space-y-6">
          {/* Group Name */}
          <FormField id="groupName" label="Group Name *" required>
            <TextInput
              id="groupName"
              placeholder="Enter group name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className=""
            />
          </FormField>

          {/* Group Description */}
          <FormField id="groupDescription" label="Group Description">
            <TextArea
              id="groupDescription"
              placeholder="Describe the purpose of this group"
              value={groupDescription}
              onChange={(e) => setGroupDescription(e.target.value)}
              className="w-full !text-black"
            />
          </FormField>
        </div>

        {/* Members Section */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Members ({selectedMembers.length})
            </h3>
            <Button
              onClick={() => setIsSearchActive(true)}
              className="!px-4 !py-2">
              <Plus className="w-4 h-4" />
              Add Members
            </Button>
          </div>

          {/* Action Buttons */}

          {/* Selected Members or Empty State */}
          {selectedMembers.length > 0 ? (
            <div className="space-y-3  h-62 overflow-y-auto">
              <div className="flex flex-wrap gap-2">
                {selectedMembers.map((member) => (
                  <div
                    key={member.student_id}
                    className="flex items-center gap-2 bg-blue-50 text-blue-800 px-3 py-2 rounded-full border border-blue-200 relative group">
                    {member?.photo_url && (
                      <img
                        src={member.photo_url}
                        alt={member.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    )}
                    <span className="text-sm font-medium max-w-24 truncate">
                      {member?.name || member?.full_name}
                    </span>
                    {getMemberBadge(member.type)}
                    <button
                      onClick={() => handleRemoveMember(member.student_id)}
                      className="text-blue-600 hover:text-blue-800 transition-colors">
                      <IoClose size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                <Search className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium mb-1">
                No members added yet
              </p>
              <p className="text-gray-400 text-sm">
                Click the buttons above to add members
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="p-6">
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {id ? (
              <Button
                onClick={handleUpdate}
                className="!px-8 !py-3 min-w-[140px]"
                disabled={!groupName.trim() || selectedMembers.length === 0}>
                Update Group
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                className="!px-8 !py-3 min-w-[140px]"
                disabled={!groupName.trim() || selectedMembers.length === 0}>
                Create Group
              </Button>
            )}
            {/* <Button
              onClick={handleSubmit}
              className="!px-8 !py-3 min-w-[140px]"
              disabled={!groupName.trim() || selectedMembers.length === 0}>
              Create Group
            </Button> */}
            {/* <Button
              onClick={clearAll}
              bgColor="bg-gray-100"
              textColor="text-gray-700"
              className="!px-8 !py-3 min-w-[140px] hover:bg-gray-200">
              Clear
            </Button> */}
            <Button
              onClick={() => router.push("/dashboard/group")}
              bgColor="bg-gray-100"
              textColor="text-gray-700"
              className="!px-8 !py-3 min-w-[140px] hover:bg-gray-200">
              Back
            </Button>
          </div>
        </div>
      </div>

      {/* Member Selection Modal */}
      {isSearchActive && (
        <AddGroupMember
          isOpen={isSearchActive}
          onClose={() => setIsSearchActive(false)}
          selectedMembers={selectedMembers}
          onMembersChange={setSelectedMembers}
          studentsData={studentsData}
          staffData={staffData}
        />
      )}
    </div>
  );
};

export default Page;
