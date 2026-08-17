import { Router } from "express";
import { getAveragePrice, getListings, listVehicles } from "../controllers/prices.controller.js";

const router = Router();

router.get("/vehicles", listVehicles);
router.get("/prices/average", getAveragePrice);
router.get("/listings", getListings);

export default router;
