import React from 'react'

const Spinner = () => {
    return (
        <div className="flex justify-center items-center h-full">
            <div className="w-8 h-8 border-3 border-t-4 border-gray-100 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
    )
}

export default Spinner
