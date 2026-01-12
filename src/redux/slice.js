import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: { name: "sai" },
  token: "",
  language: "en",
  userType: "Admin",
  standards: [],
  sections: [],
  sideBarOpen: null,
  courseSection: [],
  currentSelectedUser: null,
  isLoader: false,
  designation: [],
  department: [],
  websiteLogo: null,
  faviconLogo: null,
  activeMenu: "",
  schoolInfo: null,
};

export const slice = createSlice({
  name: "commonSlice",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },
    setSchoolInfo: (state, action) => {
      state.schoolInfo = action.payload;
    },
    setToken: (state, action) => {
      state.token = action.payload;
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
    setUserType: (state, action) => {
      state.userType = action.payload;
    },
    setSideBarOpen: (state, action) => {
      state.sideBarOpen = action.payload;
    },
    setSections: (state, action) => {
      state.sections = action.payload;
    },
    setStandards: (state, action) => {
      state.standards = action.payload;
    },
    setDesignation: (state, action) => {
      state.designation = action.payload;
    },
    setDepartment: (state, action) => {
      state.department = action.payload;
    },
    setTransportMode: (state, action) => {
      state.transportMode = action.payload;
    },
    setTransportDriverMode: (state, action) => {
      state.transportDriverMode = action.payload;
    },
    setTransportId: (state, action) => {
      state.transportId = action.payload;
    },
    setWaterLimitId: (state, action) => {
      state.waterLimitId = action.payload;
    },
    resetState: (state) => {
      const logo = state.websiteLogo;
      const faviLogo = state.faviconLogo;

      return {
        ...initialState,
        websiteLogo: logo,
        faviconLogo: faviLogo,
      };
    },

    addContent: (state, action) => {
      state.courseSection.push(action.payload);
    },
    deleteContent: (state, action) => {
      state.courseSection = state.courseSection.filter(
        (_, index) => index !== action.payload
      );
    },
    clearAllContent: (state) => {
      state.courseSection = [];
    },
    reorderContent: (state, action) => {
      const { fromIndex, toIndex } = action.payload;
      const movedItem = state.courseSection.splice(fromIndex, 1)[0];
      state.courseSection.splice(toIndex, 0, movedItem);
    },
    setCurrentSelectedUser: (state, action) => {
      state.currentSelectedUser = action.payload;
    },
    setIsLoader: (state, action) => {
      state.isLoader = action.payload;
    },
    setWebsiteLogo: (state, action) => {
      state.websiteLogo = action.payload;
    },
    setFaviconLogo: (state, action) => {
      state.faviconLogo = action.payload;
    },
    setActiveMenu: (state, action) => {
      state.activeMenu = action.payload;
    },
  },
});

export const {
  setUser,
  setToken,
  setLanguage,
  setUserType,
  setSections,
  setStandards,
  setSideBarOpen,
  resetState,
  addContent,
  deleteContent,
  clearAllContent,
  reorderContent,
  setCurrentSelectedUser,
  setIsLoader,
  setTransportId,
  setTransportMode,
  setTransportDriverMode,
  setWaterLimitId,
  setDesignation,
  setDepartment,
  setWebsiteLogo,
  setFaviconLogo,
  setActiveMenu,
  setSchoolInfo,
} = slice.actions;
export default slice.reducer;
