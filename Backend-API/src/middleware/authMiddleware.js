import User from "../models/user.js";
import Worker from "../models/worker.js";
import {
  authCookieName,
  verifyAccessToken,
} from "../services/jwt-token/jwtService.js";

export async function authenticate(request, response, next) {
  const authorization = request.get("authorization");
  const bearerToken = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
  const token = request.cookies?.[authCookieName] || bearerToken;
  if (!token) {
    return response.status(401).json({ error: "Authentication required." });
  }

  let claims;
  try {
    claims = verifyAccessToken(token);
  } catch {
    return response.status(401).json({ error: "Authentication required." });
  }

  if (
    typeof claims.sub !== "string" ||
    !Number.isInteger(claims.tokenVersion) ||
    !["admin", "worker"].includes(claims.role)
  ) {
    return response.status(401).json({ error: "Authentication required." });
  }

  const user = await User.findById(claims.sub);
  const tokenVersion = Number.isInteger(user?.tokenVersion)
    ? user.tokenVersion
    : 0;
  if (
    !user ||
    tokenVersion !== claims.tokenVersion ||
    user.role !== claims.role
  ) {
    return response.status(401).json({ error: "Authentication required." });
  }

  let workerId;
  if (user.role === "worker") {
    const worker = await Worker.findOne({ userId: user._id }).select(
      "id email",
    );
    if (
      !worker ||
      worker.email.toLowerCase() !== user.email.toLowerCase()
    ) {
      return response.status(401).json({ error: "Authentication required." });
    }
    workerId = worker.id;
  }

  request.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    workerId,
  };
  next();
}

export function authorizeRoles(...allowedRoles) {
  return (request, response, next) => {
    if (!request.user) {
      return response.status(401).json({ error: "Authentication required." });
    }

    if (!allowedRoles.includes(request.user.role)) {
      return response.status(403).json({ error: "You do not have permission to do this." });
    }

    next();
  };
}

export function authorizeWorkspaceAccess(request, response, next) {
  if (request.user.role === "admin") {
    return next();
  }

  const workerReadRoutes = new Set(["/events", "/dashboard", "/tasks"]);
  const isWorkerDetailRead =
    request.method === "GET" &&
    (/^\/events\/[^/]+$/.test(request.path) ||
      /^\/tasks\/[^/]+$/.test(request.path));
  const isWorkerCompletion =
    request.method === "PATCH" &&
    /^\/tasks\/[^/]+\/complete$/.test(request.path);

  if (
    request.user.role === "worker" &&
    ((request.method === "GET" && workerReadRoutes.has(request.path)) ||
      isWorkerDetailRead ||
      isWorkerCompletion)
  ) {
    return next();
  }

  return response.status(403).json({ error: "You do not have permission to do this." });
}
