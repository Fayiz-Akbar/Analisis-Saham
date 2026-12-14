import * as dcaService from "../services/dcaService.js";
import * as historicalSimService from "../services/historicalSimService.js";
import { sendSuccess } from "../utils/response.js";
import {
  dcaSimBodySchema,
  historicalSimBodySchema,
  parseWithSimulationSchema,
} from "../validators/simulationValidators.js";

export const postHistoricalSimulation = async (req, res, next) => {
  try {
    const payload = parseWithSimulationSchema(
      historicalSimBodySchema,
      req.body || {}
    );
    const data = await historicalSimService.runHistoricalSimulation(payload);
    return sendSuccess(
      res,
      200,
      `Simulasi historis Lump Sum untuk ${payload.symbol} berhasil dihitung.`,
      data
    );
  } catch (error) {
    return next(error);
  }
};

export const postDcaSimulation = async (req, res, next) => {
  try {
    const payload = parseWithSimulationSchema(dcaSimBodySchema, req.body || {});
    const data = await dcaService.runDcaSimulation(payload);
    return sendSuccess(
      res,
      200,
      `Simulasi Dollar-Cost Averaging (DCA) ${payload.periodMonths} bulan untuk ${payload.symbol} berhasil dihitung.`,
      data
    );
  } catch (error) {
    return next(error);
  }
};
