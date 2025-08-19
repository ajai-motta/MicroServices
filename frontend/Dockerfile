FROM node:alpine 
ENV CI=true 
ENV WDS_SOCKET_PORT=0 
WORKDIR /app 
COPY package.json ./ 
RUN npm install 
COPY ./ ./ 
# Expose Vite dev server port
EXPOSE 5173

# Run Vite dev server bound to 0.0.0.0 so Ingress can reach it
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]