"use client";

import React, { useState } from "react";
import {
  Shield,
  Database,
  Play,
  Download,
  Brush,
  RotateCcw,
  Settings,
} from "lucide-react";

const Page = () => {
  // Settings state
  const [settings, setSettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: "30",
    passwordPolicy: false,
    loginAttempts: "5",
    automaticBackup: false,
    backupFrequency: "DAILY",
    retentionPeriod: "30",
  });

  // Form data state
  const [formData, setFormData] = useState({
    schoolStartTime: "",
    schoolEndTime: "",
    lateEntryThreshold: "",
    autoMarkAbsent: "10:00:00",
  });

  // Toggle boolean settings (e.g. switch toggles)
  const handleToggle = (key) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Handle dropdown/select changes
  const handleDropdownChange = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Handle input changes for system configuration
  const handleInputChange = (key, value) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 ">
        {/* Security Settings Card */}
        <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6 col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <Shield className="w-5 h-5 text-red-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Security Settings
            </h2>
          </div>

          <div className="space-y-6">
            {/* Two-Factor Authentication */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-900 mb-1">
                  Two-Factor Authentication
                </h3>
                <p className="text-sm text-gray-600">
                  Require 2FA for all admin users
                </p>
              </div>
              <button
                onClick={() => handleToggle("twoFactorAuth")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
                  settings.twoFactorAuth ? "bg-green-600" : "bg-gray-200"
                }`}>
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.twoFactorAuth ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Session Timeout */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-900 mb-1">
                  Session Timeout
                </h3>
                <p className="text-sm text-gray-600">
                  Auto-logout after inactivity
                </p>
              </div>
              <select
                value={settings.sessionTimeout}
                onChange={(e) =>
                  handleDropdownChange("sessionTimeout", e.target.value)
                }
                className="px-3 py-1 text-sm bg-gray-100 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8">
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="1">1 hour</option>
                <option value="2">2 hours</option>
              </select>
            </div>

            {/* Password Policy */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-900 mb-1">
                  Password Policy
                </h3>
                <p className="text-sm text-gray-600">
                  Enforce strong passwords
                </p>
              </div>
              <button
                onClick={() => handleToggle("passwordPolicy")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
                  settings.passwordPolicy ? "bg-green-600" : "bg-gray-200"
                }`}>
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.passwordPolicy ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Login Attempts */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-900 mb-1">
                  Login Attempts
                </h3>
                <p className="text-sm text-gray-600">
                  Lock account after failed attempts
                </p>
              </div>
              <select
                value={settings.loginAttempts}
                onChange={(e) =>
                  handleDropdownChange("loginAttempts", e.target.value)
                }
                className="px-3 py-1 text-sm bg-gray-100 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8">
                <option value="3">3 attempts</option>
                <option value="5">5 attempts</option>
                <option value="10">10 attempts</option>
              </select>
            </div>
          </div>
        </div>

        {/* Backup & Maintenance Card */}
        {/* <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-6">
            <Database className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Backup & Maintenance
            </h2>
          </div>

          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-900 mb-1">
                  Automatic Backup
                </h3>
              </div>
              <button
                onClick={() => handleToggle("automaticBackup")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
                  settings.automaticBackup ? "bg-green-600" : "bg-gray-200"
                }`}>
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.automaticBackup ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Backup Frequency
              </span>
              <select
                value={settings.backupFrequency}
                onChange={(e) =>
                  handleDropdownChange("backupFrequency", e.target.value)
                }
                className="px-3 py-1 text-sm bg-gray-100 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="HOURLY">Hourly</option>
                <option value="DAILY">Daily</option>
                <option value="WEEKLY">Weekly</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Retention Period
              </span>
              <select
                value={settings.retentionPeriod}
                onChange={(e) =>
                  handleDropdownChange("retentionPeriod", e.target.value)
                }
                className="px-3 py-1 text-sm bg-gray-100 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8">
                <option value="7">7 days</option>
                <option value="30">30 days</option>
                <option value="90">90 days</option>
                <option value="1">1 year</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                <Play className="w-4 h-4" />
                Backup Now
              </button>
              <button className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                <Download className="w-4 h-4" />
                Download
              </button>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-sm font-medium text-gray-900 mb-4">
                System Maintenance
              </h3>
              <div className="space-y-3">
                <button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                  <Brush className="w-4 h-4" />
                  Clear Cache & Logs
                </button>
                <button className="w-full bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                  <RotateCcw className="w-4 h-4" />
                  Optimize Database
                </button>
              </div>
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default Page;
