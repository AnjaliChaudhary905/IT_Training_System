import { successResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import dashboardService from "./dashboard.service.js";



const getAdminDashboard = asyncHandler(async(req,res)=>{
    const dashboard = await dashboardService.getAdminDashboard();

    return successResponse(
        res,
        dashboard,
        "Admin dashboard fetched successfully"
    )
})

const getInstructorDashboard = asyncHandler(async (req, res) => {
    const dashboard = await dashboardService.getInstructorDashboard(
        req.user._id
    );

    return successResponse(
        res,
        dashboard,
        "Instructor dashboard fetched successfully"
    );
});
const getStudentDashboard = asyncHandler(async (req, res) => {
    const dashboard = await dashboardService.getStudentDashboard(
        req.user._id
    );

    return successResponse(
        res,
        dashboard,
        "Student dashboard fetched successfully"
    );
});

const dashboardController = {
    getAdminDashboard,
    getInstructorDashboard,
    getStudentDashboard,
}

export default dashboardController;